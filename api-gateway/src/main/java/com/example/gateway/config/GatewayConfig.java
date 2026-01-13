package com.example.gateway.config;

import org.springframework.cloud.gateway.server.mvc.filter.BeforeFilterFunctions;
import org.springframework.cloud.gateway.server.mvc.handler.HandlerFunctions;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.function.RouterFunction;
import org.springframework.web.servlet.function.ServerResponse;

import static org.springframework.cloud.gateway.server.mvc.handler.GatewayRouterFunctions.route;
import static org.springframework.cloud.gateway.server.mvc.predicate.GatewayRequestPredicates.path;

@Configuration
public class GatewayConfig {

    /**
     * Route for User Service - handles /api/users (exact match)
     */
    @Bean
    public RouterFunction<ServerResponse> userServiceBaseRoute() {
        return route("user-service-base")
                .route(path("/api/users"), HandlerFunctions.http("http://localhost:8081"))
                .before(BeforeFilterFunctions.setPath("/users"))
                .build();
    }

    /**
     * Route for User Service - handles /api/users/** (sub-paths)
     */
    @Bean
    public RouterFunction<ServerResponse> userServiceSubRoute() {
        return route("user-service-sub")
                .route(path("/api/users/**"), HandlerFunctions.http("http://localhost:8081"))
                .before(BeforeFilterFunctions.rewritePath("/api/users/(?<segment>.*)", "/users/${segment}"))
                .build();
    }

    /**
     * Route for Product Service - handles /api/products (exact match)
     */
    @Bean
    public RouterFunction<ServerResponse> productServiceBaseRoute() {
        return route("product-service-base")
                .route(path("/api/products"), HandlerFunctions.http("http://localhost:8082"))
                .before(BeforeFilterFunctions.setPath("/products"))
                .build();
    }

    /**
     * Route for Product Service - handles /api/products/** (sub-paths)
     */
    @Bean
    public RouterFunction<ServerResponse> productServiceSubRoute() {
        return route("product-service-sub")
                .route(path("/api/products/**"), HandlerFunctions.http("http://localhost:8082"))
                .before(BeforeFilterFunctions.rewritePath("/api/products/(?<segment>.*)", "/products/${segment}"))
                .build();
    }
}
