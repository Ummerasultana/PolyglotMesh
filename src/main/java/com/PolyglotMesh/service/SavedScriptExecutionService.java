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

        if (!languageValidationService.isSupported(language)) {
            return new ExecutionResponse(
                    null,
                    "Unsupported language: " + language,
                    0
            );
        }

        if (language.equalsIgnoreCase("javascript")) {
            return javaScriptService.executeJavaScript(script.getCode());
        }

        if (language.equalsIgnoreCase("python")) {
            return pythonService.executePython(script.getCode());
        }

        return new ExecutionResponse(
                null,
                "Unsupported language: " + language,
                0
        );
    }
}