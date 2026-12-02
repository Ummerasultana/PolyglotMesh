package com.PolyglotMesh.service;

import com.PolyglotMesh.dto.ExecutionResponse;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class PythonExecutionServiceTest {

    private final PythonExecutionService executionService =
            new PythonExecutionService();

    @Test
    void shouldExecuteNormalPython() {
        ExecutionResponse result =
                executionService.executePython("10 * 5");

        assertEquals("50", result.getOutput());
        assertNull(result.getError());
        assertTrue(result.getDurationMs() >= 0);
    }

    @Test
    void shouldBlockJavaHostAccess() {
        ExecutionResponse result =
                executionService.executePython(
                        "import java.lang.System"
                );

        assertNull(result.getOutput());
        assertNotNull(result.getError());
        assertFalse(result.getError().isBlank());
    }

    @Test
    void shouldBlockFileAccess() {
        ExecutionResponse result =
                executionService.executePython(
                        "open('test.txt', 'w').write('HACKED')"
                );

        assertNull(result.getOutput());
        assertNotNull(result.getError());
        assertFalse(result.getError().isBlank());
    }

    @Test
    void shouldHandleInvalidPython() {
        ExecutionResponse result =
                executionService.executePython("print(");

        assertNull(result.getOutput());
        assertNotNull(result.getError());
        assertFalse(result.getError().isBlank());
    }

    @Test
    void shouldHandleRuntimeError() {
        ExecutionResponse result =
                executionService.executePython("1 / 0");

        assertNull(result.getOutput());
        assertNotNull(result.getError());
        assertFalse(result.getError().isBlank());
    }

    @Test
    void shouldBlockInfiniteLoop() {
        ExecutionResponse result =
                executionService.executePython(
                        "while True: pass"
                );

        assertNull(result.getOutput());
        assertNotNull(result.getError());

        assertTrue(
                result.getError().equals("Code execution timed out.")
                        || result.getError().equals("Resource limit exceeded.")
        );

        assertTrue(result.getDurationMs() >= 0);
    }
}