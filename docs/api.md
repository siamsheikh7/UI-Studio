# UI Studio - API Reference

## Base URL
```
Development: http://localhost:3001/api/v1
Production:  https://api.ui-studio.com/api/v1
```

## Authentication
Protected endpoints require an access JWT in the Authorization header:
```
Authorization: Bearer <access-token>
```

The refresh token is only sent as an HttpOnly cookie. Browser clients must send
credentials when calling refresh or logout.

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
  "success": true,
  "data": {
    "status": "healthy",
    "database": {
      "status": "connected",
      "configured": true
    },
    "timestamp": "2024-01-01T00:00:00.000Z",
    "uptime": 12.34
  }
}
```

When MongoDB is not connected, the endpoint responds with HTTP `503`,
`success: false`, `data.status: "degraded"`, and database status
`"disconnected"` or `"connecting"`. It never returns connection details.

The backend loads `backend/.env`. Set `MONGODB_URI` to either a local
`mongodb://...` URI or an Atlas `mongodb+srv://...` URI. A missing URI is
allowed only in development; production startup requires a successful
connection.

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
  "password": "a-secure-password"
}
```

**Response (201):**
```json
{
  "status": "success",
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "mongodb-id",
      "name": "John Doe",
      "email": "john@example.com",
      "avatar": null,
      "role": "user",
      "isEmailVerified": false
    }
  }
}
```

Passwords must be at least 12 characters and no more than 72 UTF-8 bytes.
Registration never accepts a public role value. It requires MongoDB and distinct
`JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` values of at least 32 characters.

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
  "data": {
    "user": {
      "id": "mongodb-id",
      "name": "John Doe",
      "email": "john@example.com"
    },
    "accessToken": "short-lived-access-jwt",
    "accessTokenExpiresIn": 900
  }
}
```

The refresh token is stored server-side only as a SHA-256 hash and returned
through the `ui_studio_refresh_token` HttpOnly, SameSite=Lax cookie. Production
also marks this cookie Secure. Access tokens default to 15 minutes; refresh
tokens default to 7 days.

#### Refresh
```
POST /auth/refresh
```

Send the refresh cookie. Each successful request rotates the refresh token;
reusing a previous token is rejected with HTTP 401.

#### Current user
```
GET /auth/me
Authorization: Bearer <access-token>
```

Returns the authenticated user's safe profile.

#### Update profile
```
PATCH /auth/profile
Authorization: Bearer <access-token>
```

Accepts `name` and/or `avatar` (an HTTP(S) URL or `null`).

#### Change password
```
PATCH /auth/change-password
Authorization: Bearer <access-token>
```

Body: `{"currentPassword":"...","newPassword":"..."}`. A successful password
change invalidates the stored refresh session.

#### Logout
```
POST /auth/logout
```

Send the refresh cookie to invalidate the refresh session and clear the cookie.

**Response (200):**
```json
{
  "status": "success",
  "message": "User logged out successfully",
  "data": null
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
