package com.example.gateway.model;

import java.util.List;

public record AuthResponse(
        String token,
        String username,
        List<String> roles
) {}
