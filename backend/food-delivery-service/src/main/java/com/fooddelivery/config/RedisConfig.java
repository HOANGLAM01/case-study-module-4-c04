package com.fooddelivery.config;

import org.springframework.cache.annotation.EnableCaching;
import org.springframework.context.annotation.Configuration;

// Redis configuration disabled - using in-memory cache instead
@Configuration
@EnableCaching
public class RedisConfig {
    // Redis disabled for now
}
