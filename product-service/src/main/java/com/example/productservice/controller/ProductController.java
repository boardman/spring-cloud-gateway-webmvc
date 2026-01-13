package com.example.productservice.controller;

import com.example.productservice.model.Product;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@RestController
@RequestMapping("/products")
public class ProductController {

    private final Map<Long, Product> products = new ConcurrentHashMap<>();
    private final AtomicLong idGenerator = new AtomicLong(1);

    public ProductController() {
        // Initialize with some sample data
        createProduct(new Product(null, "Laptop Pro", "High-performance laptop",
                new BigDecimal("1299.99"), 50, "Electronics"));
        createProduct(new Product(null, "Wireless Mouse", "Ergonomic wireless mouse",
                new BigDecimal("49.99"), 200, "Electronics"));
        createProduct(new Product(null, "Coffee Maker", "Automatic drip coffee maker",
                new BigDecimal("89.99"), 75, "Appliances"));
        createProduct(new Product(null, "Running Shoes", "Lightweight running shoes",
                new BigDecimal("129.99"), 100, "Sports"));
        createProduct(new Product(null, "Desk Lamp", "LED desk lamp with adjustable brightness",
                new BigDecimal("34.99"), 150, "Home"));
    }

    @GetMapping
    public ResponseEntity<List<Product>> getAllProducts(HttpServletRequest request) {
        logAuthHeader(request, "getAllProducts");
        return ResponseEntity.ok(new ArrayList<>(products.values()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Product> getProductById(@PathVariable Long id, HttpServletRequest request) {
        logAuthHeader(request, "getProductById");
        return Optional.ofNullable(products.get(id))
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/category/{category}")
    public ResponseEntity<List<Product>> getProductsByCategory(@PathVariable String category,
                                                                HttpServletRequest request) {
        logAuthHeader(request, "getProductsByCategory");
        List<Product> filtered = products.values().stream()
                .filter(p -> p.category().equalsIgnoreCase(category))
                .toList();
        return ResponseEntity.ok(filtered);
    }

    @PostMapping
    public ResponseEntity<Product> createProduct(@RequestBody Product product, HttpServletRequest request) {
        logAuthHeader(request, "createProduct");
        return ResponseEntity.ok(createProduct(product));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Product> updateProduct(@PathVariable Long id, @RequestBody Product product,
                                                  HttpServletRequest request) {
        logAuthHeader(request, "updateProduct");
        if (!products.containsKey(id)) {
            return ResponseEntity.notFound().build();
        }
        Product updatedProduct = new Product(id, product.name(), product.description(),
                product.price(), product.stockQuantity(), product.category());
        products.put(id, updatedProduct);
        return ResponseEntity.ok(updatedProduct);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id, HttpServletRequest request) {
        logAuthHeader(request, "deleteProduct");
        if (products.remove(id) != null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }

    private Product createProduct(Product product) {
        Long id = idGenerator.getAndIncrement();
        Product newProduct = new Product(id, product.name(), product.description(),
                product.price(), product.stockQuantity(), product.category());
        products.put(id, newProduct);
        return newProduct;
    }

    private void logAuthHeader(HttpServletRequest request, String methodName) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader != null) {
            // Log just the type (Bearer/Basic) and first 20 chars for security
            String truncated = authHeader.length() > 30
                    ? authHeader.substring(0, 30) + "..."
                    : authHeader;
            System.out.println("[Product-Service] " + methodName + " - Authorization header received: " + truncated);
        } else {
            System.out.println("[Product-Service] " + methodName + " - No Authorization header");
        }
    }
}
