package com.dmerms.service;

import com.dmerms.dto.Forecast;
import com.dmerms.dto.WeatherResponse;
import com.dmerms.entity.WeatherHistory;
import com.dmerms.repository.WeatherHistoryRepository;
import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.client.RestClientException;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class WeatherService {
    @Value("${openweather.api.key}")
    private String apiKey;
    
    private final WeatherHistoryRepository weatherHistoryRepository;
    private final RestTemplate restTemplate = new RestTemplate();
    private static final String ONE_CALL_URL = "https://api.openweathermap.org/data/3.0/onecall?lat={lat}&lon={lon}&units=metric&exclude=minutely&appid={apiKey}";
    private static final String AQI_URL = "http://api.openweathermap.org/data/2.5/air_pollution?lat={lat}&lon={lon}&appid={apiKey}";
    
    private final Map<String, WeatherResponse> cache = new ConcurrentHashMap<>();
    private final Map<String, Long> lastFetchTime = new ConcurrentHashMap<>();

    private static final Map<String, double[]> DISTRICT_COORDS = new HashMap<>();
    
    static {
        DISTRICT_COORDS.put("Chennai", new double[]{13.0827, 80.2707});
        DISTRICT_COORDS.put("Coimbatore", new double[]{11.0168, 76.9558});
        DISTRICT_COORDS.put("Madurai", new double[]{9.9252, 78.1198});
        DISTRICT_COORDS.put("Salem", new double[]{11.6643, 78.1460});
        DISTRICT_COORDS.put("Erode", new double[]{11.3410, 77.7172});
        DISTRICT_COORDS.put("Trichy", new double[]{10.7905, 78.7047});
        DISTRICT_COORDS.put("Nilgiris", new double[]{11.4916, 76.7337});
        DISTRICT_COORDS.put("Thanjavur", new double[]{10.7870, 79.1378});
        DISTRICT_COORDS.put("Tiruppur", new double[]{11.1085, 77.3411});
        DISTRICT_COORDS.put("Kanyakumari", new double[]{8.0883, 77.5385});
    }

    public WeatherService(WeatherHistoryRepository weatherHistoryRepository) {
        this.weatherHistoryRepository = weatherHistoryRepository;
    }

    public WeatherResponse getCurrentWeather(String districtInput) {
        String district = formatDistrict(districtInput);
        long now = System.currentTimeMillis();
        
        if (cache.containsKey(district) && (now - lastFetchTime.getOrDefault(district, 0L)) < 60000) {
            return cache.get(district);
        }

        double[] coords = DISTRICT_COORDS.getOrDefault(district, DISTRICT_COORDS.get("Coimbatore"));
        double lat = coords[0];
        double lon = coords[1];
        
        try {
            JsonNode oneCallNode = restTemplate.getForObject(ONE_CALL_URL, JsonNode.class, lat, lon, apiKey);
            JsonNode aqiNode = restTemplate.getForObject(AQI_URL, JsonNode.class, lat, lon, apiKey);

            WeatherResponse response = new WeatherResponse();
            response.setDistrict(district);
            
            if (oneCallNode != null && oneCallNode.has("current")) {
                JsonNode current = oneCallNode.get("current");
                if (current.has("temp")) response.setTemperature(current.get("temp").asDouble());
                if (current.has("feels_like")) response.setFeelsLike(current.get("feels_like").asDouble());
                if (current.has("humidity")) response.setHumidity(current.get("humidity").asInt());
                if (current.has("pressure")) response.setPressure(current.get("pressure").asInt());
                if (current.has("wind_speed")) response.setWindSpeed(current.get("wind_speed").asDouble());
                if (current.has("clouds")) response.setCloudCoverage(current.get("clouds").asInt());
                if (current.has("sunrise")) response.setSunrise(current.get("sunrise").asLong());
                if (current.has("sunset")) response.setSunset(current.get("sunset").asLong());
                response.setVisibility(current.has("visibility") ? current.get("visibility").asInt() : 10000);
                response.setUvIndex(current.has("uvi") ? current.get("uvi").asDouble() : 0.0);
                
                if (current.has("weather") && current.get("weather").isArray() && current.get("weather").size() > 0) {
                    JsonNode weather = current.get("weather").get(0);
                    response.setWeather(weather.get("main").asText());
                    response.setIcon(weather.get("icon").asText());
                }

                List<Forecast> hourlyList = new ArrayList<>();
                if (oneCallNode.has("hourly")) {
                    for (JsonNode hour : oneCallNode.get("hourly")) {
                        Forecast f = new Forecast();
                        if (hour.has("dt")) f.setTime(hour.get("dt").asLong());
                        if (hour.has("temp")) f.setTemperature(hour.get("temp").asDouble());
                        if (hour.has("wind_speed")) f.setWindSpeed(hour.get("wind_speed").asDouble());
                        f.setPrecipitationProbability(hour.has("pop") ? hour.get("pop").asDouble() * 100 : 0.0);
                        
                        if (hour.has("weather") && hour.get("weather").isArray() && hour.get("weather").size() > 0) {
                            f.setWeather(hour.get("weather").get(0).get("main").asText());
                            f.setIcon(hour.get("weather").get(0).get("icon").asText());
                        }
                        hourlyList.add(f);
                        if (hourlyList.size() >= 24) break; 
                    }
                }
                response.setHourly(hourlyList);

                List<Forecast> dailyList = new ArrayList<>();
                if (oneCallNode.has("daily")) {
                    for (JsonNode day : oneCallNode.get("daily")) {
                        Forecast f = new Forecast();
                        if (day.has("dt")) f.setTime(day.get("dt").asLong());
                        if (day.has("temp")) {
                            JsonNode temp = day.get("temp");
                            if (temp.has("min")) f.setTempMin(temp.get("min").asDouble());
                            if (temp.has("max")) f.setTempMax(temp.get("max").asDouble());
                        }
                        f.setPrecipitationProbability(day.has("pop") ? day.get("pop").asDouble() * 100 : 0.0);
                        if (day.has("weather") && day.get("weather").isArray() && day.get("weather").size() > 0) {
                            f.setWeather(day.get("weather").get(0).get("main").asText());
                            f.setIcon(day.get("weather").get(0).get("icon").asText());
                        }
                        dailyList.add(f);
                        if (dailyList.size() >= 7) break; 
                    }
                }
                response.setDaily(dailyList);
            }

            if (aqiNode != null && aqiNode.has("list") && aqiNode.get("list").isArray() && aqiNode.get("list").size() > 0) {
                JsonNode aqiData = aqiNode.get("list").get(0);
                if (aqiData.has("main")) {
                    response.setAqi(aqiData.get("main").get("aqi").asInt());
                }
            } else {
                response.setAqi(1); // Default nominal
            }

            // Alerts
            List<String> activeAlerts = new ArrayList<>();
            if (oneCallNode != null && oneCallNode.has("alerts")) {
                for (JsonNode alert : oneCallNode.get("alerts")) {
                    activeAlerts.add(alert.get("event").asText());
                }
            }
            response.setAlerts(activeAlerts);

            calculateRisk(response);

            cache.put(district, response);
            lastFetchTime.put(district, now);

            try {
                WeatherHistory history = WeatherHistory.builder()
                    .district(response.getDistrict())
                    .temperature(response.getTemperature())
                    .humidity(response.getHumidity())
                    .pressure(response.getPressure())
                    .windSpeed(response.getWindSpeed())
                    .aqi(response.getAqi())
                    .riskLevel(response.getRiskLevel())
                    .timestamp(LocalDateTime.now())
                    .build();
                weatherHistoryRepository.save(history);
            } catch (Exception ex) {
                // Ignore save failures so we don't stop weather responses
            }

            return response;
        } catch (RestClientException e) {
            // Fallback to mock data if API key is invalid or network fails
            WeatherResponse mock = new WeatherResponse();
            mock.setDistrict(district);
            mock.setTemperature(32.5);
            mock.setFeelsLike(35.0);
            mock.setHumidity(65);
            mock.setPressure(1012);
            mock.setWindSpeed(4.5);
            mock.setCloudCoverage(40);
            mock.setSunrise(System.currentTimeMillis() / 1000 - 3600 * 6);
            mock.setSunset(System.currentTimeMillis() / 1000 + 3600 * 6);
            mock.setVisibility(10000);
            mock.setUvIndex(6.5);
            mock.setWeather("Clouds");
            mock.setIcon("03d");
            mock.setAqi(2);
            mock.setAlerts(new ArrayList<>());
            
            List<Forecast> hourlyList = new ArrayList<>();
            for (int i=0; i<24; i++) {
                Forecast f = new Forecast();
                f.setTime(System.currentTimeMillis() / 1000 + i * 3600);
                f.setTemperature(32.5 - Math.sin(i * Math.PI / 12) * 5);
                f.setWindSpeed(4.5 + Math.random() * 2);
                f.setPrecipitationProbability(i % 5 == 0 ? 30.0 : 0.0);
                f.setWeather("Clouds");
                f.setIcon("03d");
                hourlyList.add(f);
            }
            mock.setHourly(hourlyList);
            
            List<Forecast> dailyList = new ArrayList<>();
            for (int i=0; i<7; i++) {
                Forecast f = new Forecast();
                f.setTime(System.currentTimeMillis() / 1000 + i * 86400);
                f.setTempMax(35.0);
                f.setTempMin(25.0);
                f.setPrecipitationProbability(Math.random() * 40);
                f.setWeather("Clouds");
                f.setIcon("03d");
                dailyList.add(f);
            }
            mock.setDaily(dailyList);
            
            calculateRisk(mock);
            return mock;
        }
    }

    private String formatDistrict(String input) {
        if (input == null || input.trim().isEmpty()) return "Coimbatore";
        String trimmed = input.trim();
        for (String key : DISTRICT_COORDS.keySet()) {
            if (key.equalsIgnoreCase(trimmed)) return key;
        }
        return "Coimbatore";
    }

    private void calculateRisk(WeatherResponse r) {
        double temp = r.getTemperature() != null ? r.getTemperature() : 25;
        double wind = r.getWindSpeed() != null ? r.getWindSpeed() * 3.6 : 0; // m/s to km/h
        double rainProb = 0;
        if (r.getHourly() != null && !r.getHourly().isEmpty()) {
            rainProb = r.getHourly().get(0).getPrecipitationProbability();
        }
        int aqi = r.getAqi() != null ? r.getAqi() : 1;
        double uvi = r.getUvIndex() != null ? r.getUvIndex() : 0;

        int score = 0;
        List<String> threats = new ArrayList<>();

        if (rainProb > 80 && wind > 60) {
            score += 100;
            threats.add("Cyclone Risk");
        } else if (rainProb > 70) {
            score += 60;
            threats.add("Flood Risk");
        }
        if (temp > 42) {
            score += 70;
            threats.add("Heatwave Risk");
        }
        if (temp > 38 && r.getHumidity() != null && r.getHumidity() < 20) {
            score += 60;
            threats.add("Fire Risk");
        }
        if (aqi >= 5) {
            score += 50;
            threats.add("Poor Air Quality");
        }
        if (rainProb > 60 && r.getDistrict().equals("Nilgiris")) {
            score += 80;
            threats.add("Landslide Risk");
        }

        if (score >= 100) {
            r.setRiskLevel("CRITICAL");
            r.setRiskLabel("Critical Emergency");
            r.setRecommendation(String.join(", ", threats) + ". Activate emergency shelters. Issue warnings.");
        } else if (score >= 60) {
            r.setRiskLevel("HIGH");
            r.setRiskLabel("High Risk");
            r.setRecommendation(String.join(", ", threats) + ". Deploy rescue teams. Monitor conditions.");
        } else if (score >= 30) {
            r.setRiskLevel("MEDIUM");
            r.setRiskLabel("Medium Risk");
            r.setRecommendation(String.join(", ", threats) + ". Issue advisory to citizens.");
        } else {
            r.setRiskLevel("LOW");
            r.setRiskLabel("Nominal");
            r.setRecommendation("Atmospheric conditions are stable. Regular patrols.");
        }
    }
}
