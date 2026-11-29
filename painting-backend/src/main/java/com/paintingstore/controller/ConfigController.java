package com.paintingstore.controller;

import java.math.BigDecimal;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/config")
public class ConfigController {

    public record Config(BigDecimal inrPerUsd) {
    }

    private final BigDecimal inrPerUsd;

    public ConfigController(@Value("${paypal.inr-per-usd}") BigDecimal inrPerUsd) {
        this.inrPerUsd = inrPerUsd;
    }

    @GetMapping
    public Config get() {
        return new Config(inrPerUsd);
    }
}