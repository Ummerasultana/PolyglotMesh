package com.PolyglotMesh.service;

import org.springframework.stereotype.Service;

@Service
public class LanguageValidationService {

    public boolean isSupported(String language) {
        return language != null &&
                (language.equalsIgnoreCase("javascript")
                        || language.equalsIgnoreCase("python"));
    }
}