
package com.PolyglotMesh.service;

import com.PolyglotMesh.dto.ExecutionResponse;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class PolyglotExecutionServiceTest {

    private final PolyglotExecutionService executionService =
            new PolyglotExecutionService();

    @Test
    void shouldExecuteNormalJavaScript() {
        ExecutionResponse result =
                executionService.executeJavaScript("10 * 5");

        assertEquals("50", result.getOutput());
        assertNull(result.getError());
        assertTrue(result.getDurationMs() >= 0);
    }

    @Test
    void shouldBlockHostAccess() {
        ExecutionResponse result =
                executionService.executeJavaScript(
                        "Java.type('java.lang.System').getProperty('java.version')"
                );

        assertNull(result.getOutput());
        assertNotNull(result.getError());
        assertFalse(result.getError().isBlank());
    }

    @Test
    void shouldBlockFileAccess() {
        ExecutionResponse result =
                executionService.executeJavaScript(
                        "Java.type('java.io.File').listRoots()"
                );

        assertNull(result.getOutput());
        assertNotNull(result.getError());
        assertFalse(result.getError().isBlank());
    }

    @Test
    void shouldHandleInvalidJavaScript() {
        ExecutionResponse result =
                executionService.executeJavaScript("let x = ;");

        assertNull(result.getOutput());
        assertNotNull(result.getError());
        assertFalse(result.getError().isBlank());
    }

    @Test
    void shouldHandleRuntimeError() {
        ExecutionResponse result =
                executionService.executeJavaScript("undefinedVariable");

        assertNull(result.getOutput());
        assertNotNull(result.getError());
        assertFalse(result.getError().isBlank());
    }

    @Test
    void shouldBlockInfiniteLoop() {
        ExecutionResponse result =
                executionService.executeJavaScript("while (true) {}");

        assertNull(result.getOutput());
        assertNotNull(result.getError());

        assertTrue(
                result.getError().contains("Statement count limit")
                        || result.getError().contains("Resource limit exceeded.")
                        || result.getError().contains("timed out"),
                "Expected a resource-limit or timeout error, but got: "
                        + result.getError()
        );

        assertTrue(result.getDurationMs() >= 0);
    }
}
