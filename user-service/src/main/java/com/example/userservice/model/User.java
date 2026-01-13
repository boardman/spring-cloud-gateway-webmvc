package com.example.userservice.model;

public record User(
        Long id,
        String username,
        String email,
        String firstName,
        String lastName
) {}
