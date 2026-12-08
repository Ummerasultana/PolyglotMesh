
package com.PolyglotMesh.service;

import com.PolyglotMesh.dto.ExecutionResponse;
import com.PolyglotMesh.entity.Script;
import com.PolyglotMesh.repository.ScriptRepository;
import org.springframework.stereotype.Service;

@Service
public class SavedScriptExecutionService {

    private final ScriptRepository scriptRepository;
    private final PolyglotExecutionService javaScriptService;
    private final PythonExecutionService pythonService;
    private final LanguageValidationService languageValidationService;

    public SavedScriptExecutionService(
            ScriptRepository scriptRepository,
            PolyglotExecutionService javaScriptService,
            PythonExecutionService pythonService,
            LanguageValidationService languageValidationService) {

        this.scriptRepository = scriptRepository;
        this.javaScriptService = javaScriptService;
        this.pythonService = pythonService;
        this.languageValidationService = languageValidationService;
    }

    public ExecutionResponse executeSavedScript(Long id) {

        Script script = scriptRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Script not found with id: " + id));

        String language = script.getLanguage();
        String code = script.getCode();

        // Validate the saved script language
        if (language == null || language.isBlank()) {
            return new ExecutionResponse(
                    null,
                    "Script language is missing.",
                    0
            );
        }
        // Remove unnecessary spaces before validating the language
        language = language.trim();

        // Validate the saved script code
        if (code == null || code.isBlank()) {
            return new ExecutionResponse(
                    null,
                    "Script code is empty. Please add code before executing.",
                    0
            );
        }

        // Check whether the requested language is supported
        if (!languageValidationService.isSupported(language)) {
            return new ExecutionResponse(
                    null,
                    "Unsupported language: " + language,
                    0
            );
        }

        // Execute using the corresponding language service
        if (language.equalsIgnoreCase("javascript")) {
            return javaScriptService.executeJavaScript(code);
        }

        if (language.equalsIgnoreCase("python")) {
            return pythonService.executePython(code);
        }

        return new ExecutionResponse(
                null,
                "Unsupported language: " + language,
                0
        );
    }
}
