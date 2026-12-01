package com.PolyglotMesh.controller;

import com.PolyglotMesh.service.DataExchangeService;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/data-exchange")
public class DataExchangeController {

    private final DataExchangeService dataExchangeService;

    public DataExchangeController(DataExchangeService dataExchangeService) {
        this.dataExchangeService = dataExchangeService;
    }

    @PostMapping
    public Map<String, Object> exchangeData() {
        return dataExchangeService.exchangeData();
    }
}