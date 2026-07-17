package com.dmerms.controller;

import com.dmerms.dto.WeatherResponse;
import com.dmerms.service.WeatherService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/weather")
public class WeatherController {
    
    private final WeatherService weatherService;

    public WeatherController(WeatherService weatherService) {
        this.weatherService = weatherService;
    }

    @GetMapping("/current")
    public ResponseEntity<?> getCurrentWeather(@RequestParam(defaultValue = "Coimbatore") String district) {
        try {
            WeatherResponse response = weatherService.getCurrentWeather(district);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(503).body("{\"error\": \"Weather data unavailable\"}");
        }
    }
}
