# UI Studio - Architecture Documentation

## Overview

UI Studio is an AI-powered website builder with three working modes:
1. **AI Website Generation** - AI agents analyze requirements and generate complete website designs
2. **Manual Visual Editor** - Users create and customize websites through drag-and-drop
3. **Hybrid AI + Manual Editing** - Users select sections/elements and ask AI to modify them

## Monorepo Structure

```
UI-Studio/
├── frontend/          # Next.js 15 App Router application
├── backend/           # Express 5 + TypeScript API server
├── shared/            # Shared types, schemas, and utilities
├── workers/           # Background job workers (BullMQ + Redis)
├── infrastructure/    # Docker, scripts, configs
└── docs/              # Documentation
```

## Frontend Architecture

### Technology Stack
- **Next.js 15** with App Router for SSR/SSG/CSR
- **React 18** with TypeScript
- **Tailwind CSS** for styling (custom design system)
- **shadcn/ui** + **Radix UI** for accessible components
- **Zustand** for global state management
- **TanStack Query** for server state
- **Framer Motion** for animations
- **dnd-kit** for drag-and-drop editor
- **React Hook Form + Zod** for form validation

### Directory Structure
```
frontend/src/
├── app/                    # Next.js App Router pages
│   ├── (auth)/             # Authentication pages
│   ├── (dashboard)/        # Dashboard pages
│   ├── editor/[projectId]/ # Visual editor
│   ├── preview/[projectId]/# Live preview
│   └── api/                # API routes
├── components/
│   ├── ui/                 # Base UI components (shadcn)
│   ├── layout/             # Layout components
│   ├── dashboard/          # Dashboard-specific
│   ├── editor/             # Editor-specific
│   ├── ai/                 # AI-related components
│   └── common/             # Shared components
├── features/               # Feature-based modules
├── store/                  # Zustand stores
├── hooks/                  # Custom React hooks
├── services/               # API services
├── lib/                    # Utilities
├── types/                  # TypeScript types
├── constants/              # Application constants
└── styles/                 # Global styles
```

### Design System
- **Dark SaaS theme** with burgundy accents
- **Colors**: Background `#101014`, Surface `#1A1A22`, Primary `#A52D50`
- **Typography**: Geist/Inter
- **Border radius**: 0.5rem default, 0.75rem lg
- **CSS Variables** for theming support

## Backend Architecture

### Technology Stack
- **Express 5** with TypeScript
- **MongoDB** with **Mongoose** ODM
- **Zod** for validation
- **JWT** authentication with bcrypt
- **Helmet**, **CORS**, **Rate Limiting** for security
- **Pino** for structured logging
- **Multer** for file uploads
- **BullMQ + Redis** for background jobs

### Directory Structure
```
backend/src/
├── config/              # Configuration modules
├── modules/             # Feature modules (clean architecture)
│   ├── auth/
│   ├── users/
│   ├── projects/
│   ├── requirements/
│   ├── assets/
│   ├── ai-agent/
│   ├── design/
│   ├── editor/
│   ├── preview/
│   ├── export/
│   ├── history/
│   └── admin/
├── ai/                  # AI architecture
│   ├── providers/       # Provider adapters
│   ├── agents/          # Specialized agents
│   ├── prompts/         # Prompt templates
│   ├── workflows/       # Agent workflows
│   ├── schemas/         # Zod schemas
│   └── tools/           # AI tools
├── jobs/                # Background jobs
├── middlewares/         # Express middlewares
├── routes/              # API routes
├── utils/               # Utilities
├── types/               # TypeScript types
├── app.ts               # Express app setup
└── server.ts            # Server entry point
```

### API Structure
- **Prefix**: `/api/v1`
- **Health**: `GET /api/v1/health`
- **Auth**: `/api/v1/auth`
- **Projects**: `/api/v1/projects`
- **Designs**: `/api/v1/designs`
- **Assets**: `/api/v1/assets`
- **AI**: `/api/v1/ai`

## Shared Package

### Design JSON Schema
The core of the system - a versioned, validated schema for:
- Pages, Sections, Components
- Nested children with properties
- Responsive styles per breakpoint
- Design tokens (colors, typography, spacing)
- Animations and interactions
- Component variants and constraints

### Schema Principles
1. **No arbitrary components** - all must be registered
2. **Versioned** for forward/backward compatibility
3. **Serializable** to JSON for storage/transmission
4. **Usable by all modes** - AI, manual editor, hybrid, preview, export

## AI Architecture

### Multi-Provider Support
- **OpenAI** (GPT-4o, GPT-4o-mini)
- **Google Gemini** (1.5 Flash, 1.5 Pro)
- **Anthropic** (Claude 3.5 Sonnet)

### Agent System
10 specialized agents:
1. **Project Manager** - Orchestrates generation
2. **Requirement Analysis** - Extracts features/constraints
3. **UI/UX Designer** - Creates design JSON
4. **Design Planner** - Plans responsive layouts
5. **Frontend Developer** - Generates Next.js code
6. **Responsive Design** - Optimizes breakpoints
7. **Animation** - Creates animations
8. **Accessibility** - Ensures WCAG compliance
9. **QA** - Validates designs
10. **Self-Healing** - Fixes issues automatically

### Provider Interface
- Abstract base class for adapters
- Standardized request/response format
- Structured output with Zod validation
- Configurable via environment variables

## Database Architecture

### Collections (MongoDB/Mongoose)
- **Users** - Authentication, profiles, preferences
- **Projects** - Project metadata, settings
- **Requirements** - User requirements, analysis
- **Assets** - Images, fonts, icons, files
- **Designs** - Design JSON documents
- **Design Versions** - Version history
- **AI Tasks** - Generation job tracking
- **Agent Runs** - Agent execution logs
- **Exports** - Export jobs and artifacts
- **Templates** - Reusable templates
- **Usage Logs** - Analytics and billing

### Connection Modes
- **Connected** - Full MongoDB functionality
- **Disabled** - Simulated operations for development without DB

## Workers & Background Jobs

### BullMQ Queues
- **ai-jobs** - AI generation, analysis, modification
- **preview-jobs** - Preview rendering
- **export-jobs** - Code export, project packaging
- **visual-qa-jobs** - Visual regression testing

### Worker Types
- **AI Worker** - Processes AI generation jobs
- **Preview Worker** - Renders design previews
- **Export Worker** - Generates Next.js projects

## Infrastructure

### Docker Compose Services
- **MongoDB** - Local development database
- **Redis** - BullMQ queue backend
- **Frontend** - Next.js development server
- **Backend** - Express API server
- **Workers** - Background job processors

### Storage Abstraction
- **Local** - Default for development
- **S3-compatible** - Production (AWS S3, MinIO, Cloudflare R2)

## Security

- JWT-based authentication with httpOnly cookies
- Password hashing with bcrypt (cost 12)
- Helmet.js for security headers
- CORS configuration
- Rate limiting (100 req/15min per IP)
- Input validation with Zod
- Structured logging with Pino
- Environment-based configuration

## Development Workflow

### Commands
```bash
npm run dev           # Start all services
npm run dev:frontend  # Frontend only
npm run dev:backend   # Backend only
npm run build         # Build all packages
npm run lint          # Lint all packages
npm run typecheck     # Type check all packages
```

### Environment Variables
See `.env.example` for all required variables.

## Future Roadmap

1. **Real-time Collaboration** - WebSocket-based multi-user editing
2. **Component Marketplace** - Shareable component library
3. **Plugin System** - Extensible editor with plugins
4. **Advanced AI** - Fine-tuned models for design tasks
5. **Deployment Integration** - Vercel, Netlify, AWS deploy
6. **Team Features** - Organizations, permissions, reviews
7. **Design System Builder** - Create and manage design tokens
