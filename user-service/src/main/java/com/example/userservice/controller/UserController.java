package com.example.userservice.controller;

import com.example.userservice.model.User;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@RestController
@RequestMapping("/users")
public class UserController {

    private final Map<Long, User> users = new ConcurrentHashMap<>();
    private final AtomicLong idGenerator = new AtomicLong(1);

    public UserController() {
        // Initialize with some sample data
        createUser(new User(null, "johndoe", "john@example.com", "John", "Doe"));
        createUser(new User(null, "janedoe", "jane@example.com", "Jane", "Doe"));
        createUser(new User(null, "bobsmith", "bob@example.com", "Bob", "Smith"));
    }

    @GetMapping
    public ResponseEntity<List<User>> getAllUsers(HttpServletRequest request) {
        logAuthHeader(request, "getAllUsers");
        return ResponseEntity.ok(new ArrayList<>(users.values()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<User> getUserById(@PathVariable Long id, HttpServletRequest request) {
        logAuthHeader(request, "getUserById");
        return Optional.ofNullable(users.get(id))
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<User> createUser(@RequestBody User user, HttpServletRequest request) {
        logAuthHeader(request, "createUser");
        return ResponseEntity.ok(createUser(user));
    }

    @PutMapping("/{id}")
    public ResponseEntity<User> updateUser(@PathVariable Long id, @RequestBody User user,
                                           HttpServletRequest request) {
        logAuthHeader(request, "updateUser");
        if (!users.containsKey(id)) {
            return ResponseEntity.notFound().build();
        }
        User updatedUser = new User(id, user.username(), user.email(), user.firstName(), user.lastName());
        users.put(id, updatedUser);
        return ResponseEntity.ok(updatedUser);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id, HttpServletRequest request) {
        logAuthHeader(request, "deleteUser");
        if (users.remove(id) != null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    private User createUser(User user) {
        Long id = idGenerator.getAndIncrement();
        User newUser = new User(id, user.username(), user.email(), user.firstName(), user.lastName());
        users.put(id, newUser);
        return newUser;
    }

    private void logAuthHeader(HttpServletRequest request, String methodName) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null) {
            // Log just the type (Bearer/Basic) and first 20 chars for security
            String truncated = authHeader.length() > 30
                    ? authHeader.substring(0, 30) + "..."
                    : authHeader;
            System.out.println("[User-Service] " + methodName + " - Authorization header received: " + truncated);
        } else {
            System.out.println("[User-Service] " + methodName + " - No Authorization header");
        }
    }
}
