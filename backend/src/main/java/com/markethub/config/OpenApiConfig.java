package com.markethub.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import org.springframework.context.annotation.Configuration;

@Configuration
@OpenAPIDefinition(info = @Info(
        title = "MarketHub API",
        version = "1.0.0",
        description = "Multi-vendor e-commerce backend built with Spring Boot 3.5, MySQL 8, Flyway, and JWT security. "
                + "Public endpoints require no token; protected endpoints require a Bearer JWT token via the Authorize button."))
@SecurityScheme(name = "bearer", type = SecuritySchemeType.HTTP, scheme = "bearer", bearerFormat = "JWT")
public class OpenApiConfig {
}
