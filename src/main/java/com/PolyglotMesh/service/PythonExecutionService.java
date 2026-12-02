package com.PolyglotMesh.service;

import com.PolyglotMesh.dto.ExecutionResponse;
import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import org.graalvm.polyglot.Context;
import org.graalvm.polyglot.Engine;
import org.graalvm.polyglot.PolyglotException;
import org.graalvm.polyglot.ResourceLimits;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.PrintStream;
import java.util.concurrent.*;

@Service
public class PythonExecutionService {

    private static final long TIMEOUT_SECONDS = 5;
    private static final long STATEMENT_LIMIT = 1_000_000;

    private final Engine engine = Engine.newBuilder().build();

    @PostConstruct
    public void warmUpPython() {
        try (Context context = Context.newBuilder("python")
                .engine(engine)
                .allowHostAccess(org.graalvm.polyglot.HostAccess.NONE)
                .allowHostClassLookup(className -> false)
                .allowIO(false)
                .allowNativeAccess(false)
                .allowCreateThread(false)
                .build()) {

            context.eval("python", "1 + 1");
        }
    }

    public ExecutionResponse executePython(String code) {

        long startTime = System.currentTimeMillis();

        ExecutorService executor = Executors.newSingleThreadExecutor();

        try {

            Future<String> future = executor.submit(() -> {

                ResourceLimits limits = ResourceLimits.newBuilder()
                        .statementLimit(STATEMENT_LIMIT, null)
                        .build();

                ByteArrayOutputStream outputStream =
                        new ByteArrayOutputStream();

                PrintStream printStream =
                        new PrintStream(outputStream);

                try {

                    try (Context context = Context.newBuilder("python")
                            .engine(engine)
                            .out(printStream)
                            .err(printStream)
                            .allowHostAccess(
                                    org.graalvm.polyglot.HostAccess.NONE
                            )
                            .allowHostClassLookup(
                                    className -> false
                            )
                            .allowIO(false)
                            .allowNativeAccess(false)
                            .allowCreateThread(false)
                            .resourceLimits(limits)
                            .build()) {

                        var result = context.eval("python", code);

                        String printedOutput =
                                outputStream.toString().trim();

                        if (!printedOutput.isEmpty()) {
                            return printedOutput;
                        }

                        if (result != null && !result.isNull()) {

                            String resultText = result.toString();

                            if (!resultText.equals(
                                    "<module '__main__'>")) {
                                return resultText;
                            }
                        }

                        return "";
                    }

                } catch (PolyglotException e) {

                    if (e.isResourceExhausted()
                            || e.isCancelled()) {

                        throw new RuntimeException(
                                "Resource limit exceeded."
                        );
                    }

                    throw new RuntimeException(e.getMessage());

                } catch (Exception e) {

                    throw new RuntimeException(e.getMessage());

                } finally {

                    printStream.close();
                }
            });

            String output = future.get(
                    TIMEOUT_SECONDS,
                    TimeUnit.SECONDS
            );

            long duration =
                    System.currentTimeMillis() - startTime;

            return new ExecutionResponse(
                    output,
                    null,
                    duration
            );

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

    @PreDestroy
    public void shutdownEngine() {
        engine.close();
    }
}