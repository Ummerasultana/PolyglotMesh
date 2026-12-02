package com.PolyglotMesh.controller;

import com.PolyglotMesh.dto.ExecutionResponse;
import com.PolyglotMesh.service.SavedScriptExecutionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/scripts")
public class SavedScriptExecutionController {

    private final SavedScriptExecutionService savedScriptExecutionService;

    public SavedScriptExecutionController(
            SavedScriptExecutionService savedScriptExecutionService) {

        this.savedScriptExecutionService = savedScriptExecutionService;
    }

    @PostMapping("/{id}/execute")
    public ResponseEntity<ExecutionResponse> executeSavedScript(
            @PathVariable Long id) {

        try {
            ExecutionResponse response =
                    savedScriptExecutionService.executeSavedScript(id);

            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {

            return ResponseEntity.notFound().build();
        }
    }
}