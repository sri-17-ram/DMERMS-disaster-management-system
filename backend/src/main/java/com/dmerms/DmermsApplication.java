package com.dmerms;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class DmermsApplication {
    public static void main(String[] args) {
        SpringApplication.run(DmermsApplication.class, args);
    }
}
