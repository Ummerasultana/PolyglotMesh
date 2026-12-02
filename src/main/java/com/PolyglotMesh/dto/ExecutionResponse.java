package com.PolyglotMesh.dto;

public class ExecutionResponse {

    private String output;
    private String error;
    private long durationMs;

    public ExecutionResponse() {
    }

    public ExecutionResponse(String output, String error, long durationMs) {
        this.output = output;
        this.error = error;
        this.durationMs = durationMs;
    }

    public String getOutput() {
        return output;
    }

    public void setOutput(String output) {
        this.output = output;
    }

    public String getError() {
        return error;
    }

    public void setError(String error) {
        this.error = error;
    }

    public long getDurationMs() {
        return durationMs;
    }

    public void setDurationMs(long durationMs) {
        this.durationMs = durationMs;
    }
}