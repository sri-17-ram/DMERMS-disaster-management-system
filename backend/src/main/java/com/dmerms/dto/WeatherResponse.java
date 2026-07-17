package com.dmerms.dto;

import java.util.List;
import lombok.Data;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import lombok.Builder;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WeatherResponse {
    private String district;
    private Double temperature;
    private Double feelsLike;
    private Integer humidity;
    private Integer pressure;
    private Double windSpeed;
    private Integer visibility;
    private Double uvIndex;
    private Integer cloudCoverage;
    private Long sunrise;
    private Long sunset;
    private String weather;
    private String icon;
    private Integer aqi;
    private String riskLevel;
    private String riskLabel;
    private String recommendation;
    private List<Forecast> hourly;
    private List<Forecast> daily;
    private List<String> alerts;
}
