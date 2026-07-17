package com.dmerms.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;
import java.time.LocalDateTime;

@Entity
@Table(name = "weather_history")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class WeatherHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String district;
    private Double temperature;
    private Integer humidity;
    private Integer pressure;
    private Double windSpeed;
    private Integer aqi;
    private String riskLevel;

    private LocalDateTime timestamp;
}
