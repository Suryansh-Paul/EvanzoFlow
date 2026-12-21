package com.evan.careerflow.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HealthController {

    public record HealthStatus(String status) {}

    @GetMapping("/health")
    public HealthStatus health() {
        return new HealthStatus("ok");
    }
}
