package com.dmerms.dto;

import lombok.Data;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import lombok.Builder;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Forecast {
    private Long time;
    private Double temperature;
    private Double tempMin;
    private Double tempMax;
    private Double precipitationProbability;
    private Double windSpeed;
    private String weather;
    private String icon;
}
