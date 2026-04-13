package com.clinic.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Arrays;
import java.util.List;

@RestController
@RequestMapping("/api/cities")
public class CityController {

    @GetMapping
    public ResponseEntity<List<String>> getCities() {
        List<String> cities = Arrays.asList("Chennai", "Madurai", "Coimbatore");
        return ResponseEntity.ok(cities);
    }
}
