package com.evan.careerflow;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;

@SpringBootApplication
@EnableCaching
public class CareerflowApplication {

    public static void main(String[] args) {
        SpringApplication.run(CareerflowApplication.class, args);
    }

}
