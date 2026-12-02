package com.PolyglotMesh.service;

import com.PolyglotMesh.dto.ExecutionResponse;
import org.graalvm.polyglot.Context;
import org.graalvm.polyglot.PolyglotException;
import org.graalvm.polyglot.ResourceLimits;
import org.graalvm.polyglot.Value;
import org.springframework.stereotype.Service;

import java.util.concurrent.*;

@Service
public class PolyglotExecutionService {

    private static final long TIMEOUT_SECONDS = 5;
    private static final long STATEMENT_LIMIT = 1_000_000;

    public ExecutionResponse executeJavaScript(String code) {

        long startTime = System.currentTimeMillis();

        ExecutorService executor = Executors.newSingleThreadExecutor();

        try {

            Future<String> future = executor.submit(() -> {

                ResourceLimits limits = ResourceLimits.newBuilder()
                        .statementLimit(STATEMENT_LIMIT, null)
                        .build();

                try {

                    try (Context context = Context.newBuilder("js")
                            .allowHostAccess(org.graalvm.polyglot.HostAccess.NONE)
                            .allowHostClassLookup(className -> false)
                            .allowIO(false)
                            .allowNativeAccess(false)
                            .allowCreateThread(false)
                            .resourceLimits(limits)
                            .build()) {

                        Value result = context.eval("js", code);

                        return result.toString();
                    }

                } catch (PolyglotException e) {

                    if (e.isResourceExhausted() || e.isCancelled()) {
                        throw new RuntimeException("Resource limit exceeded.");
                    }

                    throw new RuntimeException(e.getMessage());

                } catch (Exception e) {

                    throw new RuntimeException(e.getMessage());
                }
            });

            String output = future.get(TIMEOUT_SECONDS, TimeUnit.SECONDS);

            long duration = System.currentTimeMillis() - startTime;

            return new ExecutionResponse(output, null, duration);

        } catch (TimeoutException e) {

            long duration = System.currentTimeMillis() - startTime;

            return new ExecutionResponse(
                    null,
                    "Code execution timed out.",
                    duration
            );

        } catch (InterruptedException e) {

            Thread.currentThread().interrupt();

            long duration = System.currentTimeMillis() - startTime;

            return new ExecutionResponse(
                    null,
                    "Execution interrupted.",
                    duration
            );

        } catch (ExecutionException e) {

            long duration = System.currentTimeMillis() - startTime;

            Throwable cause = e.getCause();

            return new ExecutionResponse(
                    null,
                    cause != null ? cause.getMessage() : "Execution failed.",
                    duration
            );

        } finally {

            executor.shutdownNow();
        }
    }
}