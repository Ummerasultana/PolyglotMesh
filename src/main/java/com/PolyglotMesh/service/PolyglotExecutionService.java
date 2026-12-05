package com.PolyglotMesh.service;

import com.PolyglotMesh.dto.ExecutionResponse;
import org.graalvm.polyglot.Context;
import org.graalvm.polyglot.HostAccess;
import org.graalvm.polyglot.PolyglotException;
import org.graalvm.polyglot.ResourceLimits;
import org.graalvm.polyglot.Value;
import org.graalvm.polyglot.proxy.ProxyExecutable;
import org.graalvm.polyglot.proxy.ProxyObject;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;
import java.util.StringJoiner;
import java.util.concurrent.*;

@Service
public class PolyglotExecutionService {

    private static final long TIMEOUT_SECONDS = 5;
    private static final long STATEMENT_LIMIT = 1_000_000;

    public ExecutionResponse executeJavaScript(String code) {

        long startTime = System.currentTimeMillis();

        ExecutorService executor =
                Executors.newSingleThreadExecutor();

        try {

            Future<String> future = executor.submit(() -> {

                ResourceLimits limits = ResourceLimits.newBuilder()
                        .statementLimit(STATEMENT_LIMIT, null)
                        .build();

                StringBuilder capturedOutput = new StringBuilder();

                try (Context context = Context.newBuilder("js")
                        .allowHostAccess(HostAccess.NONE)
                        .allowHostClassLookup(className -> false)
                        .allowIO(false)
                        .allowNativeAccess(false)
                        .allowCreateThread(false)
                        .resourceLimits(limits)
                        .build()) {

                    // Create a restricted console object
                    Map<String, Object> consoleMethods = new HashMap<>();

                    ProxyExecutable logger = args -> {

                        StringJoiner line = new StringJoiner(" ");

                        for (Value arg : args) {
                            if (arg.isString()) {
                                line.add(arg.asString());
                            } else if (arg.isNumber()) {
                                line.add(arg.toString());
                            } else if (arg.isBoolean()) {
                                line.add(String.valueOf(arg.asBoolean()));
                            } else if (arg.isNull()) {
                                line.add("null");
                            } else {
                                line.add(arg.toString());
                            }
                        }

                        capturedOutput.append(line)
                                .append(System.lineSeparator());

                        return null;
                    };

                    consoleMethods.put("log", logger);
                    consoleMethods.put("info", logger);
                    consoleMethods.put("warn", logger);
                    consoleMethods.put("error", logger);

                    ProxyObject console =
                            ProxyObject.fromMap(consoleMethods);

                    context.getBindings("js")
                            .putMember("console", console);

                    // Execute JavaScript
                    Value result = context.eval("js", code);

                    String resultText = "";

                    if (!result.isNull()
                            && !"undefined".equals(result.toString())) {

                        resultText = result.toString();
                    }

                    // Combine console output and final expression
                    StringBuilder finalOutput =
                            new StringBuilder(capturedOutput);

                    if (!resultText.isEmpty()) {

                        if (finalOutput.length() > 0) {
                            finalOutput.append(System.lineSeparator());
                        }

                        finalOutput.append(resultText);
                    }

                    return finalOutput.toString();
                }

            });

            String output = future.get(
                    TIMEOUT_SECONDS,
                    TimeUnit.SECONDS
            );

            long duration =
                    System.currentTimeMillis() - startTime;

            return new ExecutionResponse(output, null, duration);

        } catch (TimeoutException e) {

            long duration =
                    System.currentTimeMillis() - startTime;

            return new ExecutionResponse(
                    null,
                    "Code execution timed out.",
                    duration
            );

        } catch (InterruptedException e) {

            Thread.currentThread().interrupt();

            long duration =
                    System.currentTimeMillis() - startTime;

            return new ExecutionResponse(
                    null,
                    "Execution interrupted.",
                    duration
            );

        } catch (ExecutionException e) {

            long duration =
                    System.currentTimeMillis() - startTime;

            Throwable cause = e.getCause();

            return new ExecutionResponse(
                    null,
                    cause != null
                            ? cause.getMessage()
                            : "Execution failed.",
                    duration
            );

        } finally {

            executor.shutdownNow();
        }
    }
}