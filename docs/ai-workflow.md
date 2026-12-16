# UI Studio - AI Workflow Documentation

## Overview

UI Studio uses a multi-agent AI system for website generation. Each agent specializes in a specific aspect of the design process.

## Architecture

```
User Requirements
       │
       ▼
┌──────────────────┐
│ Project Manager  │ ──► Project Plan
└──────────────────┘
       │
       ▼
┌──────────────────┐
│ Requirement      │ ──► Structured Analysis
│ Analysis Agent   │
└──────────────────┘
       │
       ▼
┌──────────────────┐
│ UI/UX Designer   │ ──► Design JSON v1
└──────────────────┘
       │
       ▼
┌──────────────────┐     ┌──────────────────┐
│ Design Planner   │     │ Responsive Design│
└──────────────────┘     └──────────────────┘
       │                       │
       ▼                       ▼
┌──────────────────┐     ┌──────────────────┐
│ Frontend Dev     │     │ Animation Agent  │
└──────────────────┘     └──────────────────┘
       │                       │
       └───────────┬───────────┘
                   ▼
         ┌──────────────────┐
         │ Accessibility    │
         └──────────────────┘
                   │
                   ▼
         ┌──────────────────┐
         │ QA Agent         │
         └──────────────────┘
                   │
                   ▼
         ┌──────────────────┐
         │ Self-Healing     │
         └──────────────────┘
```

## Agents

### 1. Project Manager Agent
**Role:** Orchestrates the entire generation process

**Input:** User requirements, preferences, constraints
**Output:** Project plan with scope, pages, tech stack, timeline

### 2. Requirement Analysis Agent
**Role:** Extracts structured information from natural language

**Input:** Raw user requirements
**Output:** 
- Key features and functionalities
- Target audience
- Design preferences
- Technical constraints
- Required integrations

### 3. UI/UX Designer Agent
**Role:** Generates the core Design JSON

**Input:** Requirements analysis, style preferences
**Output:** Complete Design JSON with:
- Page structure
- Sections and components
- Typography, colors, spacing
- Responsive styles
- Assets and animations

### 4. Design Planner Agent
**Role:** Plans responsive layouts and breakpoints

**Input:** Design JSON
**Output:** Enhanced design with:
- Mobile-first breakpoints
- Layout adaptations
- Component responsiveness

### 5. Frontend Developer Agent
**Role:** Generates production-ready Next.js code

**Input:** Design JSON
**Output:** 
- Next.js project structure
- Component files
- Styles
- Configuration

### 6. Responsive Design Agent
**Role:** Optimizes design for all screen sizes

**Input:** Design JSON
**Output:** Design with complete responsive styles

### 7. Animation Agent
**Role:** Creates meaningful animations and interactions

**Input:** Design JSON, component hierarchy
**Output:** Animation definitions per component

### 8. Accessibility Agent
**Role:** Ensures WCAG 2.1 AA compliance

**Input:** Design JSON
**Output:** Accessibility report + fixes

### 9. QA Agent
**Role:** Validates design quality

**Input:** Design JSON, original requirements
**Output:** Quality report with issues

### 10. Self-Healing Agent
**Role:** Automatically fixes common issues

**Input:** Design JSON, QA report
**Output:** Fixed Design JSON

## Provider Interface

All providers implement the same interface:

```typescript
interface AIProviderAdapter {
  sendRequest(request: AIRequest): Promise<AIResponse>
  parseStructuredResponse<T>(response: AIResponse, schema: ZodSchema<T>): Promise<StructuredAIResponse<T>>
}
```

## Supported Providers

| Provider | Models | Best For |
|----------|--------|----------|
| OpenAI | GPT-4o, GPT-4o-mini | General purpose, code |
| Gemini | 2.5 Flash, 2.5 Pro | Large context, cost-effective |
| Anthropic | Claude Sonnet 4 | Reasoning, design tasks |

## Job Queue (BullMQ)

Jobs are processed asynchronously:

```typescript
// Job types
type AIJobType = 
  | 'generate-design'
  | 'analyze-requirements'
  | 'modify-section'
  | 'preview-design'
  | 'export-code'

// Job data
interface AIJobData {
  jobType: AIJobType
  designId?: string
  requirements?: string
  preferences?: Record<string, unknown>
  design?: any
  agent?: string
  prompt?: string
}
```

## Prompt Engineering

### System Prompts
Each agent has a specialized system prompt defining:
- Role and expertise
- Output format requirements
- Design principles
- Constraints

### User Prompts
Dynamic prompts include:
- User requirements
- Current design context
- Previous agent outputs
- Specific instructions

## Structured Output

All agents return structured output validated by Zod schemas:

```typescript
const designSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  version: z.string(),
  schemaVersion: z.string(),
  root: z.union([pageSchema, componentSchema]),
  registeredComponents: z.record(z.string(), z.any()),
  exportSettings: z.object({...}),
})
```

## Error Handling

- Transient provider failures (timeouts, network errors, HTTP 429, and HTTP 5xx) → Retry with capped exponential backoff, jitter, and Gemini `Retry-After` support. `AI_GENERATION_MAX_RETRIES` is limited to 0–2 retries.
- Gemini transient failures → By default, the ordered fallback chain is `gemini-3.8-flash`, then `gemini-3.6-flash`. Override it with `GEMINI_FALLBACK_MODELS` containing up to two verified model IDs, for example `GEMINI_FALLBACK_MODELS=gemini-3.6-flash,gemini-3.8-flash`. Each distinct model is tried at most once per generation within the existing 0–2 retry budget; repeated model IDs and the primary model are skipped. The legacy `GEMINI_FALLBACK_MODEL` setting remains supported when the list is empty. No fallback occurs for authentication, permission, invalid-request, or unsupported-model errors.
- Gemini timeout → `AI_REQUEST_TIMEOUT_MS` is a shared budget for Gemini model requests and retry delays. Each model attempt is capped at an even share of that budget (based on the configured maximum attempts), further limited by remaining time, so one slow model cannot consume the whole budget before fallback. A provider `Retry-After` longer than the remaining budget ends retries instead of being ignored.
- Provider errors → Internal logs include provider/model, attempt duration, HTTP status, provider code, retry delay, and final failure reason; credentials are redacted and provider details are not returned to clients.
- Schema validation failures → Self-healing agent attempts fix
- Token limits → Chunk and process incrementally
- Timeout → Retry only while the shared Gemini request budget and configured retry limit allow it.

## Monitoring

Track per-agent metrics:
- Success rate
- Average execution time
- Token usage
- Error types
