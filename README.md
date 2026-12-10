# UI Studio

**AI-Powered Website Builder** — Create stunning, production-ready websites with AI generation, visual editing, and hybrid workflows.

## 🎯 Vision

UI Studio empowers anyone to build professional websites by combining:
- **AI Generation** — Describe your vision, get a complete design
- **Visual Editor** — Drag, drop, and customize every element
- **Hybrid Workflow** — Select any section and ask AI to refine it

All designs export as clean, production-ready Next.js projects.

## ✨ Features

| Feature | Status |
|---------|--------|
| 🎨 AI Website Generation | 🚧 Planned |
| 🖱️ Visual Drag-and-Drop Editor | 🚧 Planned |
| 🔀 Hybrid AI + Manual Editing | 🚧 Planned |
| 📱 Responsive Design (Mobile/Tablet/Desktop) | 🚧 Planned |
| 🎭 Animations & Interactions | 🚧 Planned |
| ♿ Accessibility (WCAG) | 🚧 Planned |
| 📦 Next.js Project Export | 🚧 Planned |
| 🔧 Component Library | 🚧 Planned |
| 📚 Version History | 🚧 Planned |
| 🌙 Dark/Light Theme | ✅ Ready |

## 🏗️ Architecture

```
UI-Studio/
├── frontend/          # Next.js 15 + React 18 + TypeScript
├── backend/           # Express 5 + TypeScript + MongoDB
├── shared/            # Shared types, schemas, design system
├── workers/           # BullMQ + Redis background jobs
├── infrastructure/    # Docker, scripts, configs
└── docs/              # Documentation
```

### Tech Stack

**Frontend**
- Next.js 15 (App Router)
- React 18 + TypeScript
- Tailwind CSS + shadcn/ui + Radix UI
- Zustand + TanStack Query
- Framer Motion + dnd-kit

**Backend**
- Express 5 + TypeScript
- MongoDB + Mongoose
- Zod validation
- JWT authentication
- Pino logging

**AI**
- Multi-provider: OpenAI, Gemini, Anthropic
- 10 specialized agents
- Structured output with Zod

**Infrastructure**
- Docker Compose (MongoDB, Redis)
- BullMQ for job queues
- Local/S3 storage abstraction

## 🚀 Quick Start

### Prerequisites
- Node.js 22+
- npm 10+
- MongoDB (optional for development without database-backed features; required in production)
- Redis (optional - required for background workers)

### Installation

```bash
# Clone and navigate
cd UI-Studio

# Install all dependencies
npm run install:all

# If backend/.env does not already exist, copy the example
if (-not (Test-Path backend/.env)) { Copy-Item .env.example backend/.env }

# Configure your .env with API keys
# At minimum, add one AI provider key

# Start development servers
npm run dev
```

### Environment Variables

See `.env.example` for all options. Required for AI features:
```env
# At least one AI provider
OPENAI_API_KEY=sk-...
# or
GEMINI_API_KEY=...
# or
ANTHROPIC_API_KEY=...
```

Optional for full functionality:
```env
MONGODB_URI=mongodb://localhost:27017/ui-studio
REDIS_URL=redis://localhost:6379
JWT_ACCESS_SECRET=<unique-random-secret-at-least-32-characters>
JWT_REFRESH_SECRET=<different-unique-random-secret-at-least-32-characters>
ACCESS_TOKEN_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d
```
The backend reads `backend/.env` when started from its workspace. Keep MongoDB
credentials and JWT secrets there; `.env` files are ignored by Git. Authentication
requires distinct access and refresh secrets; generate each independently.

### Available Commands

```bash
npm run dev           # Start all services (frontend + backend)
npm run dev:frontend  # Frontend only (port 3000)
npm run dev:backend   # Backend only (port 3001)
npm run dev:worker    # Background AI jobs (requires Redis)
npm run build         # Build all packages
npm run lint          # Lint the frontend
npm run typecheck     # TypeScript check all packages
npm run test          # Run tests
```

### Access Points

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:3001/api/v1 |
| Health Check | http://localhost:3001/api/v1/health |

## 📁 Project Structure

### Frontend (`/frontend`)
```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/             # Login, register
│   ├── (dashboard)/        # Dashboard pages
│   ├── editor/[projectId]/ # Visual editor
│   └── preview/[projectId]/# Live preview
├── components/
│   ├── ui/                 # Base components (shadcn)
│   ├── layout/             # Layout components
│   ├── editor/             # Editor components
│   └── ai/                 # AI components
├── features/               # Feature modules
├── store/                  # Zustand stores
├── hooks/                  # Custom hooks
├── services/               # API services
├── lib/                    # Utilities
└── types/                  # TypeScript types
```

### Backend (`/backend`)
```
src/
├── config/              # Configuration
├── modules/             # Feature modules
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
│   └── schemas/         # Zod schemas
├── jobs/                # Background jobs
├── middlewares/         # Express middlewares
├── routes/              # API routes
└── utils/               # Utilities
```

### Shared (`/shared`)
```
schemas/         # Design JSON schema (Zod)
types/           # TypeScript types
constants/       # Shared constants
design-system/   # Design tokens
```

## 🔧 Configuration

### Design System
Customize in `frontend/tailwind.config.ts`:
- Colors (primary: #A52D50, dark theme)
- Typography (Inter/Geist)
- Border radius
- Animations

### AI Providers
Configure in `backend/src/ai/providers/`:
- OpenAI: GPT-4o, GPT-4o-mini
- Gemini: 2.5 Flash, 2.5 Pro
- Anthropic: Claude Sonnet 4

### Database
- Development: Local MongoDB or simulated mode
- Production: MongoDB Atlas
- Connection: `MONGODB_URI` environment variable

## 📚 Documentation

- [Architecture](docs/architecture.md) - System architecture overview
- [Development Plan](docs/development-plan.md) - Roadmap and phases
- [API Reference](docs/api.md) - API endpoints (coming soon)
- [Database Schema](docs/database.md) - MongoDB collections (coming soon)
- [AI Workflow](docs/ai-workflow.md) - Agent system details (coming soon)
- [Design Schema](docs/design-schema.md) - Design JSON reference (coming soon)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run `npm run lint` and `npm run typecheck`
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details.

## 🙏 Acknowledgments

- [shadcn/ui](https://ui.shadcn.com) - Beautiful components
- [Radix UI](https://radix-ui.com) - Accessible primitives
- [Tailwind CSS](https://tailwindcss.com) - Utility-first CSS
- [Next.js](https://nextjs.org) - React framework
- [dnd-kit](https://dndkit.com) - Drag and drop

---

**UI Studio** — Building the future of website creation, one AI agent at a time.
