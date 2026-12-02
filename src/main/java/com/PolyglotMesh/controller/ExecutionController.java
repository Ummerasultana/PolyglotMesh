package com.PolyglotMesh.controller;

import com.PolyglotMesh.dto.ExecutionResponse;
import com.PolyglotMesh.service.LanguageValidationService;
import com.PolyglotMesh.service.PolyglotExecutionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/execute")
public class ExecutionController {

    private final PolyglotExecutionService executionService;
    private final LanguageValidationService languageValidationService;

    public ExecutionController(
            PolyglotExecutionService executionService,
            LanguageValidationService languageValidationService) {

        this.executionService = executionService;
        this.languageValidationService = languageValidationService;
    }

    @PostMapping("/{language}")
    public ResponseEntity<?> execute(
            @PathVariable String language,
            @RequestBody String code) {

        if (!languageValidationService.isSupported(language)) {
            return ResponseEntity.badRequest()
                    .body("Unsupported language: " + language);
        }

        if (language.equalsIgnoreCase("javascript")) {
            ExecutionResponse response =
                    executionService.executeJavaScript(code);

            return ResponseEntity.ok(response);
        }

        return ResponseEntity.badRequest()
                .body("Python execution endpoint is handled separately.");
    }
}