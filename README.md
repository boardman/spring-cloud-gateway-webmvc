# Spring Boot Microservices Demo

A demonstration of microservices architecture using Spring Boot with:
- API Gateway (Spring Cloud Gateway MVC)
- JWT Authentication
- Two backend microservices
- React frontend

## Architecture

```
┌──────────────┐     ┌─────────────────────────────────────┐
│              │     │           API Gateway               │
│    React     │────▶│         (Port 8080)                 │
│   Frontend   │     │  - JWT Authentication               │
│  (Port 3000) │     │  - Route to backend services        │
│              │     │  - Authorization header propagation │
└──────────────┘     └─────────────┬───────────────────────┘
                                   │
                     ┌─────────────┴─────────────┐
                     │                           │
              ┌──────▼──────┐            ┌───────▼─────┐
              │ User Service│            │   Product   │
              │  (Port 8081)│            │   Service   │
              │             │            │ (Port 8082) │
              └─────────────┘            └─────────────┘
```

## Services

### API Gateway (Port 8080)
- Routes requests to backend services
- Handles authentication via HTTP Basic → JWT
- Propagates Authorization headers to backend services
- Endpoints:
  - `POST /auth/login` - Get JWT token (accepts username/password in body)
  - `GET/POST/PUT/DELETE /api/users/**` → User Service
  - `GET/POST/PUT/DELETE /api/products/**` → Product Service

### User Service (Port 8081)
- CRUD operations for users
- Logs received Authorization headers

### Product Service (Port 8082)
- CRUD operations for products
- Filter products by category
- Logs received Authorization headers

## Prerequisites

- Java 21+
- Maven 3.8+
- Node.js 18+

## Running the Application

### 1. Start Backend Services

From the `microservices-demo` directory:

```bash
# Build all services
mvn clean install

# Start each service in separate terminals:

# Terminal 1 - API Gateway
cd api-gateway
mvn spring-boot:run

# Terminal 2 - User Service
cd user-service
mvn spring-boot:run

# Terminal 3 - Product Service
cd product-service
mvn spring-boot:run
```

### 2. Start Frontend

```bash
cd frontend
npm install
npm start
```

The React app will open at http://localhost:3000

## Test Credentials

| Username | Password | Roles |
|----------|----------|-------|
| user     | password | USER  |
| admin    | admin    | USER, ADMIN |

## API Examples

### Login (Get JWT Token)

```bash
curl -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "user", "password": "password"}'
```

Response:
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "username": "user",
  "roles": ["ROLE_USER"]
}
```

### Access Protected Endpoints

```bash
# Get all users
curl http://localhost:8080/api/users/ \
  -H "Authorization: Bearer <token>"

# Get all products
curl http://localhost:8080/api/products/ \
  -H "Authorization: Bearer <token>"

# Get products by category
curl http://localhost:8080/api/products/category/Electronics \
  -H "Authorization: Bearer <token>"

# Create a user
curl -X POST http://localhost:8080/api/users/ \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"username": "newuser", "email": "new@example.com", "firstName": "New", "lastName": "User"}'

# Create a product
curl -X POST http://localhost:8080/api/products/ \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"name": "New Product", "description": "Description", "price": 99.99, "stockQuantity": 10, "category": "Electronics"}'
```

## Authorization Header Propagation

The API Gateway automatically forwards the `Authorization` header to backend services. You can verify this by checking the console logs of the User Service and Product Service, which log received authorization headers:

```
[User-Service] getAllUsers - Authorization header received: Bearer eyJhbGciOiJI...
[Product-Service] getAllProducts - Authorization header received: Bearer eyJhbGciOiJI...
```

## Configuration

### JWT Settings (api-gateway/src/main/resources/application.yml)

```yaml
jwt:
  secret: mySecretKeyForJWTTokenGenerationMustBeAtLeast256BitsLong
  expiration: 3600000  # 1 hour
```

### Gateway Routes (GatewayConfig.java)

Routes are configured programmatically:
- `/api/users/**` → `http://localhost:8081/users/**`
- `/api/products/**` → `http://localhost:8082/products/**`

## Project Structure

```
microservices-demo/
├── pom.xml                    # Parent POM
├── api-gateway/               # API Gateway service
│   ├── src/main/java/com/example/gateway/
│   │   ├── config/            # Security & Gateway config
│   │   ├── controller/        # Auth controller
│   │   ├── filter/            # JWT authentication filter
│   │   ├── model/             # Request/Response DTOs
│   │   └── service/           # JWT service
│   └── src/main/resources/
│       └── application.yml
├── user-service/              # User microservice
│   ├── src/main/java/com/example/userservice/
│   │   ├── controller/
│   │   └── model/
│   └── src/main/resources/
│       └── application.yml
├── product-service/           # Product microservice
│   ├── src/main/java/com/example/productservice/
│   │   ├── controller/
│   │   └── model/
│   └── src/main/resources/
│       └── application.yml
└── frontend/                  # React frontend
    ├── public/
    └── src/
        ├── components/        # React components
        └── services/          # API service
```
