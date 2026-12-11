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

All project endpoints require an access token:
```
Authorization: Bearer <access-token>
```

Project ownership always comes from the authenticated account. Requests cannot
assign or change `ownerId`. A project belonging to another account is reported
as `404 Project not found`, the same as a missing project.

#### List Projects
```
GET /projects
```

**Query Parameters:**
| Param | Type | Default | Description |
|-------|------|---------|-------------|
| page | number | 1 | Page number |
| limit | number | 20 | Items per page |
| search | string | - | Case-insensitive project-name search |
| status | string | - | `draft`, `generating`, `ready`, or `failed` |
| sortBy | string | `createdAt` | `createdAt` or `updatedAt` |
| sortOrder | string | `desc` | `asc` or `desc` |

`limit` is capped at 100. Soft-deleted projects are excluded.

**Response (200):**
```json
{
  "status": "success",
  "data": [
    {
      "id": "mongodb-id",
      "ownerId": "owner-mongodb-id",
      "name": "My Website",
      "description": "A beautiful website",
      "status": "draft",
      "design": null,
      "thumbnail": null,
      "deletedAt": null,
      "createdAt": "2026-12-11T00:00:00.000Z",
      "updatedAt": "2026-12-11T00:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "totalPages": 1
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
  "description": "A beautiful website",
  "status": "draft",
  "design": {
    "id": "5d6b7a16-3ed2-49e1-a162-4c5f8ebca0fd",
    "name": "My Website Design",
    "version": "1.0.0",
    "schemaVersion": "1.0.0",
    "root": {
      "id": "72a5e870-93c0-4b89-8b5a-854e4e6d13f7",
      "type": "page"
    },
    "registeredComponents": {},
    "exportSettings": {
      "target": "nextjs",
      "includeComponents": true,
      "minify": false
    }
  },
  "thumbnail": "https://cdn.example.com/site-preview.png"
}
```

`name` is required (1–120 characters). Description is optional (up to 5,000
characters). Status defaults to `draft`; `design` is validated with the shared
Design JSON schema. A thumbnail may be an HTTP(S) URL or a local `/storage...`
reference. Do not send `ownerId` or database-managed fields.

**Response (201):**
```json
{
  "status": "success",
  "data": {
    "id": "mongodb-id",
    "ownerId": "owner-mongodb-id",
    "name": "My Website",
    "description": "A beautiful website",
    "status": "draft",
    "design": null,
    "thumbnail": null,
    "deletedAt": null,
    "createdAt": "2026-12-11T00:00:00.000Z",
    "updatedAt": "2026-12-11T00:00:00.000Z"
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
  "data": {
    "id": "mongodb-id",
    "ownerId": "owner-mongodb-id",
    "name": "My Website",
    "description": "A beautiful website",
    "status": "draft",
    "design": null,
    "thumbnail": null,
    "deletedAt": null,
    "createdAt": "2026-12-11T00:00:00.000Z",
    "updatedAt": "2026-12-11T00:00:00.000Z"
  }
}
```

#### Update Project
```
PATCH /projects/:id
```

Accepts any non-empty combination of `name`, `description`, `status`, `design`,
and `thumbnail`. Send `null` for `design` or `thumbnail` to remove it. Unknown
fields—including `ownerId`, timestamps, and `deletedAt`—are rejected.

**Response (200):**
```json
{
  "status": "success",
  "data": {
    "id": "mongodb-id",
    "ownerId": "owner-mongodb-id",
    "name": "Updated Website",
    "description": "Updated description",
    "status": "ready",
    "design": null,
    "thumbnail": null,
    "deletedAt": null,
    "createdAt": "2026-12-11T00:00:00.000Z",
    "updatedAt": "2026-12-11T00:01:00.000Z"
  }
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
  "message": "Project deleted successfully",
  "data": null
}
```

Deletion is soft: `deletedAt` is set and the project is omitted from list,
retrieve, update, and subsequent delete operations.

Invalid input or MongoDB IDs return HTTP 400. Missing or non-owned projects
return HTTP 404. Missing/invalid access tokens return HTTP 401; unavailable
MongoDB returns HTTP 503. Unexpected database failures return a generic HTTP
500 response without database details.

#### Generate a website design
```
POST /projects/:id/generations
Authorization: Bearer <access-token>
Idempotency-Key: <unique-request-key>
```

Generation is synchronous: the request remains open until the configured
provider returns a design or fails. The current worker uses BullMQ but is not
wired to persist generation results, and Redis is optional, so this endpoint
does not report queued/background work.

**Body:**
```json
{
  "requirements": "Create a responsive marketing website for a boutique travel company.",
  "preferences": {
    "style": "Warm editorial with large photography",
    "colorPalette": ["#234567", "#fff"],
    "typography": "Serif headings and sans-serif body",
    "layout": "A clear hero, destination cards, and a booking call to action"
  }
}
```

`requirements` is required (10–12,000 characters). Preferences are optional;
supported fields are `style`, `colorPalette`, `typography`, and `layout`.
The server validates generated JSON against the shared Design schema before
persisting it. On success, the project design is replaced and project status
becomes `ready`.

**Response (201; a completed idempotent replay returns 200):**
```json
{
  "status": "success",
  "data": {
    "generation": {
      "id": "generation-mongodb-id",
      "projectId": "project-mongodb-id",
      "status": "completed",
      "provider": "anthropic",
      "model": "claude-sonnet-4-20250514",
      "attemptCount": 1,
      "tokenUsage": {
        "promptTokens": 1200,
        "completionTokens": 2400,
        "totalTokens": 3600
      },
      "design": {},
      "error": null
    },
    "project": {
      "id": "project-mongodb-id",
      "name": "My Website",
      "status": "ready",
      "design": {},
      "updatedAt": "2026-12-11T00:00:00.000Z"
    },
    "replayed": false
  }
}
```

The lifecycle is `processing`, `completed`, or `failed`; it does not report a
queued status. A generation history record is saved for each accepted attempt.
If the provider key is missing, generation fails safely with HTTP 503 and its
failed record remains available in history. Transient provider timeouts and
invalid schema output are retried up to `AI_GENERATION_MAX_RETRIES`.

When supplied, `Idempotency-Key` must contain 1–128 printable non-space
characters. Reusing the key with the same input returns the previous completed
result without another provider call. Reusing it with different input returns
HTTP 409. Only one generation may process a project at a time.

#### List generation history
```
GET /projects/:id/generations?page=1&limit=20
Authorization: Bearer <access-token>
```

Returns paginated history metadata for the authenticated project's generations.
The history list omits the Design payload; use the detail endpoint to retrieve
the generated design.

#### Get a generation
```
GET /projects/:id/generations/:generationId
Authorization: Bearer <access-token>
```

Returns the generation record, including its validated Design when completed.
Both the project and generation must belong to the authenticated user.

Generation failures return a safe error code/message and generation ID; provider
messages, credentials, raw invalid output, and stack traces are not returned.
HTTP 400 indicates invalid input/IDs, 401 missing or invalid access token, 404
missing or non-owned resources, 409 an active/conflicting idempotent request,
429 rate limiting, 502 provider/schema failure, 503 missing provider
configuration or temporary provider unavailability, and 504 provider timeout.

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
