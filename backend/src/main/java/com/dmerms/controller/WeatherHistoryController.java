package com.dmerms.controller;

import com.dmerms.entity.WeatherHistory;
import com.dmerms.repository.WeatherHistoryRepository;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/weather/history")
public class WeatherHistoryController {

    private final WeatherHistoryRepository weatherHistoryRepository;

    public WeatherHistoryController(WeatherHistoryRepository weatherHistoryRepository) {
        this.weatherHistoryRepository = weatherHistoryRepository;
    }

    @GetMapping("/export")
    public ResponseEntity<byte[]> exportHistory() {
        List<WeatherHistory> history = weatherHistoryRepository.findTop50ByOrderByTimestampDesc();
        
        StringBuilder csv = new StringBuilder();
        csv.append("ID,District,Temperature,Humidity,Pressure,WindSpeed,AQI,RiskLevel,Timestamp\n");
        for (WeatherHistory h : history) {
            csv.append(h.getId()).append(",")
               .append(h.getDistrict()).append(",")
               .append(h.getTemperature()).append(",")
               .append(h.getHumidity()).append(",")
               .append(h.getPressure()).append(",")
               .append(h.getWindSpeed()).append(",")
               .append(h.getAqi()).append(",")
               .append(h.getRiskLevel()).append(",")
               .append(h.getTimestamp()).append("\n");
        }
        
        byte[] data = csv.toString().getBytes();
        
        HttpHeaders headers = new HttpHeaders();
        headers.set(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=weather-history.csv");
        headers.setContentType(MediaType.parseMediaType("text/csv"));

        return ResponseEntity.ok()
                .headers(headers)
                .body(data);
    }
}
