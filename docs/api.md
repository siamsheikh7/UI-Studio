# UI Studio - API Reference

## Base URL
```
Development: http://localhost:3001/api/v1
Production:  https://api.ui-studio.com/api/v1
```

## Authentication
Most endpoints require authentication via JWT token in Authorization header:
```
Authorization: Bearer <token>
```

Or via httpOnly cookie (set on login).

## Response Format
```json
{
  "status": "success|fail|error",
  "data": {},
  "message": "",
  "errors": []
}
```

## Endpoints

### Health
```
GET /health
```
Returns API health status.

**Response:**
```json
{
  "status": "ok",
  "apiVersion": "v1",
  "database": "connected",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

---

### Authentication

#### Register
```
POST /auth/register
```

**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "securepassword123",
  "confirmPassword": "securepassword123"
}
```

**Response (201):**
```json
{
  "status": "success",
  "message": "User registered successfully",
  "token": "jwt_token_here",
  "user": {
    "id": "mongodb-id",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

Registration and login require a reachable MongoDB instance and a `JWT_SECRET`
of at least 32 characters. The session token is also set as an HttpOnly cookie.
When authentication dependencies are unavailable, the API responds with HTTP
503 rather than returning a simulated account or token.

#### Login
```
POST /auth/login
```

**Body:**
```json
{
  "email": "john@example.com",
  "password": "securepassword123"
}
```

**Response (200):**
```json
{
  "status": "success",
  "message": "User logged in successfully",
  "token": "jwt_token_here",
  "user": {
    "id": "mongodb-id",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

#### Logout
```
POST /auth/logout
```

**Response (200):**
```json
{
  "status": "success",
  "message": "User logged out successfully"
}
```

---

### Projects

#### List Projects
```
GET /projects
```

**Query Parameters:**
| Param | Type | Default | Description |
|-------|------|---------|-------------|
| page | number | 1 | Page number |
| limit | number | 20 | Items per page |
| search | string | - | Search by name/description |

**Response (200):**
```json
{
  "status": "success",
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 50,
    "totalPages": 3
  }
}
```

#### Create Project
```
POST /projects
```

**Body:**
```json
{
  "name": "My Website",
  "description": "A beautiful website"
}
```

**Response (201):**
```json
{
  "status": "success",
  "data": {
    "id": "uuid",
    "name": "My Website",
    "description": "A beautiful website",
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z",
    "designId": null
  }
}
```

#### Get Project
```
GET /projects/:id
```

**Response (200):**
```json
{
  "status": "success",
  "data": {...}
}
```

#### Update Project
```
PATCH /projects/:id
```

**Body:** Any project fields

**Response (200):**
```json
{
  "status": "success",
  "data": {...}
}
```

#### Delete Project
```
DELETE /projects/:id
```

**Response (200):**
```json
{
  "status": "success",
  "message": "Project deleted"
}
```

---

### Designs (Coming Soon)
```
GET    /designs
POST   /designs
GET    /designs/:id
PATCH  /designs/:id
DELETE /designs/:id
GET    /designs/:id/versions
POST   /designs/:id/versions
GET    /designs/:id/export
```

---

### Assets (Coming Soon)
```
GET    /assets
POST   /assets/upload
GET    /assets/:id
DELETE /assets/:id
```

---

### AI Generation (Coming Soon)
```
POST   /ai/generate
GET    /ai/jobs/:id
GET    /ai/jobs/:id/status
POST   /ai/modify
```

---

### Error Codes
| Code | Description |
|------|-------------|
| 400 | Bad Request - Validation error |
| 401 | Unauthorized - Invalid/missing token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 429 | Too Many Requests - Rate limited |
| 500 | Internal Server Error |
| 503 | Service Unavailable - Dependencies down |
