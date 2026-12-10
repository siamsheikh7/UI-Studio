# UI Studio - Database Schema

## Overview

The backend currently persists user accounts through a Mongoose `User` model.
Project routes still use process-local in-memory storage, and the remaining
collections below describe planned data models rather than implemented ones.
Authentication requires MongoDB; health and project-list development can run
without it.

## Collections

### Users
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique, lowercase, indexed),
  passwordHash: String (excluded from queries by default),
  createdAt: Date,
  updatedAt: Date,
}
```

### Projects
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: Users, indexed),
  name: String,
  description: String,
  thumbnail: String,
  designId: ObjectId (ref: Designs),
  settings: {
    framework: Enum['nextjs', 'react', 'html'],
    styling: Enum['tailwind', 'css', 'styled-components'],
    typescript: Boolean,
  },
  isPublic: Boolean,
  createdAt: Date,
  updatedAt: Date,
  deletedAt: Date,
}
```

### Designs
```javascript
{
  _id: ObjectId,
  projectId: ObjectId (ref: Projects, indexed),
  name: String,
  description: String,
  version: String, // semantic version
  schemaVersion: String, // schema version for migrations
  designJson: Object, // validated Design JSON schema
  rootId: String, // UUID of root component
  registeredComponents: Map<String, Object>,
  exportSettings: {
    target: Enum['nextjs', 'html', 'react'],
    includeComponents: Boolean,
    minify: Boolean,
  },
  createdAt: Date,
  updatedAt: Date,
  deletedAt: Date,
}
```

### DesignVersions
```javascript
{
  _id: ObjectId,
  designId: ObjectId (ref: Designs, indexed),
  version: String, // semantic version
  designJson: Object, // full design snapshot
  changes: String, // description of changes
  createdBy: ObjectId (ref: Users),
  createdAt: Date,
}
```

### Assets
```javascript
{
  _id: ObjectId,
  projectId: ObjectId (ref: Projects, indexed),
  userId: ObjectId (ref: Users),
  filename: String,
  originalName: String,
  mimeType: String,
  size: Number,
  width: Number,
  height: Number,
  url: String,
  storageKey: String,
  storageProvider: Enum['local', 's3'],
  folder: String,
  tags: [String],
  createdAt: Date,
  updatedAt: Date,
}
```

### Requirements
```javascript
{
  _id: ObjectId,
  projectId: ObjectId (ref: Projects, indexed),
  userId: ObjectId (ref: Users),
  input: String, // raw user input
  analysis: Object, // structured analysis from AI
  status: Enum['pending', 'analyzing', 'completed', 'failed'],
  createdAt: Date,
  updatedAt: Date,
}
```

### AITasks
```javascript
{
  _id: ObjectId,
  projectId: ObjectId (ref: Projects),
  designId: ObjectId (ref: Designs),
  userId: ObjectId (ref: Users),
  type: Enum['generate', 'analyze', 'modify', 'preview', 'export'],
  status: Enum['queued', 'processing', 'completed', 'failed'],
  provider: String,
  model: String,
  prompt: String,
  result: Object,
  error: String,
  tokensUsed: {
    prompt: Number,
    completion: Number,
    total: Number,
  },
  startedAt: Date,
  completedAt: Date,
  createdAt: Date,
}
```

### AgentRuns
```javascript
{
  _id: ObjectId,
  aiTaskId: ObjectId (ref: AITasks),
  agentType: String,
  input: Object,
  output: Object,
  success: Boolean,
  error: String,
  executionTime: Number, // milliseconds
  tokensUsed: Number,
  createdAt: Date,
}
```

### Exports
```javascript
{
  _id: ObjectId,
  projectId: ObjectId (ref: Projects),
  designId: ObjectId (ref: Designs),
  userId: ObjectId (ref: Users),
  format: Enum['nextjs', 'html', 'react', 'zip'],
  status: Enum['pending', 'processing', 'completed', 'failed'],
  downloadUrl: String,
  expiresAt: Date,
  error: String,
  createdAt: Date,
}
```

### Templates
```javascript
{
  _id: ObjectId,
  name: String,
  description: String,
  category: String,
  thumbnail: String,
  designJson: Object,
  tags: [String],
  isOfficial: Boolean,
  downloads: Number,
  createdAt: Date,
  updatedAt: Date,
}
```

### UsageLogs
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: Users),
  projectId: ObjectId (ref: Projects),
  designId: ObjectId (ref: Designs),
  action: Enum['generate', 'edit', 'preview', 'export', 'delete', 'login', 'register'],
  agent: String,
  metadata: Object,
  ip: String,
  userAgent: String,
  createdAt: Date,
}
```

## Indexes

### Compound Indexes
- `Projects`: `{ userId: 1, createdAt: -1 }`
- `Designs`: `{ projectId: 1, version: 1 }`
- `DesignVersions`: `{ designId: 1, version: -1 }`
- `Assets`: `{ projectId: 1, folder: 1 }`
- `AITasks`: `{ projectId: 1, status: 1 }`
- `UsageLogs`: `{ userId: 1, createdAt: -1 }`

### TTL Indexes
- `AITasks`: `createdAt` expires after 30 days
- `Exports`: `expiresAt` (auto-cleanup)

## Migrations
Schema version tracked in `Designs.schemaVersion`. Migration scripts in `backend/src/migrations/`.

## Development Mode

Without `MONGODB_URI`, authentication endpoints return HTTP 503 rather than
creating simulated users. Project CRUD remains process-local and its data
resets when the backend restarts, whether or not MongoDB is configured.
