# UI Studio - Design JSON Schema Reference

## Overview

The Design JSON is the single source of truth for all website representations in UI Studio. It's used by:
- AI Generation agents
- Visual Editor
- Hybrid Editing
- Live Preview
- Code Export

## Root Structure

```json
{
  "id": "uuid",
  "name": "My Website",
  "description": "A beautiful website",
  "version": "1.0.0",
  "schemaVersion": "1.0.0",
  "root": { /* Page or Component */ },
  "registeredComponents": {},
  "exportSettings": {
    "target": "nextjs",
    "includeComponents": true,
    "minify": false
  },
  "createdAt": "2024-01-01T00:00:00.000Z",
  "updatedAt": "2024-01-01T00:00:00.000Z"
}
```

## Component Types

### Page
Top-level container representing a web page.

```json
{
  "id": "uuid",
  "type": "page",
  "tag": "html",
  "children": [/* Sections/Components */],
  "background": { "value": "#101014", "opacity": 1 },
  "layout": "vertical",
  "constraints": { /* ... */ },
  "typography": { /* ... */ },
  "colors": {},
  "spacing": { "top": 0, "right": 0, "bottom": 0, "left": 0 },
  "responsive": { "xs": {}, "sm": {}, "md": {}, "lg": {}, "xl": {}, "2xl": {} },
  "visible": true,
  "assets": [],
  "animation": {},
  "variants": [],
  "version": "1.0.0",
  "metadata": {}
}
```

### Section
A semantic section within a page (hero, features, footer, etc.)

```json
{
  "id": "uuid",
  "type": "section",
  "tag": "section",
  "layout": "vertical",
  "width": 1200,
  "height": 800,
  "backgroundColor": { "value": "#1A1A22", "opacity": 1 },
  "padding": { "top": 64, "right": 24, "bottom": 64, "left": 24 },
  "margin": { "top": 0, "right": 0, "bottom": 0, "left": 0 },
  "children": [/* Components */],
  "constraints": { /* ... */ },
  "typography": { /* ... */ },
  "colors": {},
  "spacing": { "top": 0, "right": 0, "bottom": 0, "left": 0 },
  "responsive": { "xs": {}, "sm": {}, "md": {}, "lg": {}, "xl": {}, "2xl": {} },
  "visible": true,
  "assets": [],
  "animation": {},
  "variants": [],
  "version": "1.0.0",
  "metadata": {}
}
```

### Component
Reusable UI component (button, card, heading, etc.)

```json
{
  "id": "uuid",
  "type": "component",
  "tag": "div",
  "componentId": "button-primary",
  "text": "Click me",
  "props": {
    "variant": "primary",
    "size": "lg",
    "disabled": false
  },
  "constraints": { /* ... */ },
  "typography": { /* ... */ },
  "colors": {
    "background": { "value": "#A52D50", "opacity": 1 },
    "text": { "value": "#FFFFFF", "opacity": 1 }
  },
  "spacing": { "top": 0, "right": 0, "bottom": 0, "left": 0 },
  "responsive": { "xs": {}, "sm": {}, "md": {}, "lg": {}, "xl": {}, "2xl": {} },
  "visible": true,
  "assets": [],
  "animation": {
    "name": "fade-in",
    "type": "fade",
    "duration": 300,
    "easing": "ease",
    "delay": 0
  },
  "variants": [
    { "name": "primary", "styles": {} },
    { "name": "secondary", "styles": {} }
  ],
  "version": "1.0.0",
  "metadata": {}
}
```

## Base Properties (All Components)

### Constraints
```json
{
  "minWidth": 0,
  "maxWidth": 1920,
  "minHeight": 0,
  "maxHeight": 1080,
  "minAspectRatio": 0.1,
  "maxAspectRatio": 16,
  "preserveRatio": true
}
```

### Typography
```json
{
  "fontFamily": "Inter, system-ui, sans-serif",
  "fontSize": "16px",
  "fontWeight": "400",
  "fontStyle": "normal",
  "textTransform": "none",
  "lineHeight": "normal",
  "letterSpacing": "0px",
  "color": "#F5F5F5"
}
```

### Colors
```json
{
  "background": { "value": "#1A1A22", "opacity": 1 },
  "text": { "value": "#F5F5F5", "opacity": 1 },
  "border": { "value": "#353540", "opacity": 1 },
  "primary": { "value": "#A52D50", "opacity": 1 }
}
```

### Spacing
```json
{
  "top": 0,
  "right": 0,
  "bottom": 0,
  "left": 0
}
```

### Responsive Styles
Per-breakpoint overrides:
```json
{
  "xs": { "width": 100, "padding": { "top": 16, "right": 16, "bottom": 16, "left": 16 } },
  "sm": { "width": 100, "padding": { "top": 24, "right": 24, "bottom": 24, "left": 24 } },
  "md": { "width": 100, "maxWidth": "768px" },
  "lg": { "width": 100, "maxWidth": "1024px" },
  "xl": { "width": 100, "maxWidth": "1280px" },
  "2xl": { "width": 100, "maxWidth": "1536px" }
}
```

### Animation
```json
{
  "name": "fade-in",
  "type": "fade",
  "duration": 300,
  "easing": "ease",
  "delay": 0,
  "iterationCount": 1,
  "direction": "normal",
  "playState": "running",
  "from": { "opacity": 0 },
  "to": { "opacity": 1 },
  "config": {}
}
```

Animation types: `fade`, `slide`, `scale`, `rotate`, `custom`

### Assets
```json
[
  {
    "id": "uuid",
    "type": "image",
    "src": "https://example.com/image.jpg",
    "alt": "Hero image",
    "width": 1920,
    "height": 1080
  }
]
```

Asset types: `image`, `font`, `icon`, `svg`

### Variants
```json
[
  {
    "name": "primary",
    "description": "Primary button style",
    "styles": {
      "background": "#A52D50",
      "color": "#FFFFFF"
    }
  },
  {
    "name": "secondary",
    "description": "Secondary button style",
    "styles": {
      "background": "transparent",
      "color": "#A52D50",
      "border": "1px solid #A52D50"
    }
  }
]
```

## Registered Components

Component definitions for rendering:

```json
{
  "button-primary": {
    "name": "Primary Button",
    "tag": "button",
    "defaultProps": {
      "variant": "primary",
      "size": "md"
    },
    "propTypes": {
      "variant": { "type": "string", "enum": ["primary", "secondary", "outline"] },
      "size": { "type": "string", "enum": ["sm", "md", "lg"] },
      "disabled": { "type": "boolean" },
      "onClick": { "type": "function" }
    },
    "styles": { /* base styles */ },
    "variants": [ /* ... */ ]
  }
}
```

## Valid Component Types

| Type | Description |
|------|-------------|
| `page` | Root page container |
| `section` | Semantic page section |
| `div` | Generic container |
| `heading` | h1-h6 headings |
| `paragraph` | Text paragraphs |
| `image` | Images |
| `button` | Buttons |
| `input` | Form inputs |
| `card` | Card components |
| `container` | Layout containers |
| `grid` | Grid layouts |
| `column` | Grid columns |

## Schema Versioning

- `schemaVersion` in root tracks schema compatibility
- `version` in each component tracks component version
- Migrations handled by Design Planner agent
- Backward compatibility maintained

## Export Settings

```json
{
  "target": "nextjs",
  "includeComponents": true,
  "minify": false
}
```

Targets: `nextjs`, `html`, `react`

## Example: Complete Minimal Design

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "name": "Landing Page",
  "description": "Simple landing page",
  "version": "1.0.0",
  "schemaVersion": "1.0.0",
  "root": {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "type": "page",
    "children": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440002",
        "type": "section",
        "backgroundColor": { "value": "#101014", "opacity": 1 },
        "padding": { "top": 80, "right": 24, "bottom": 80, "left": 24 },
        "children": [
          {
            "id": "550e8400-e29b-41d4-a716-446655440003",
            "type": "component",
            "componentId": "heading-1",
            "text": "Welcome to UI Studio",
            "typography": {
              "fontSize": "48px",
              "fontWeight": "700",
              "color": "#F5F5F5"
            }
          },
          {
            "id": "550e8400-e29b-41d4-a716-446655440004",
            "type": "component",
            "componentId": "paragraph",
            "text": "Build websites at the speed of thought",
            "typography": {
              "fontSize": "20px",
              "color": "#A1A1AA"
            },
            "spacing": { "top": 16 }
          },
          {
            "id": "550e8400-e29b-41d4-a716-446655440005",
            "type": "component",
            "componentId": "button-primary",
            "text": "Get Started",
            "spacing": { "top": 32 }
          }
        ]
      }
    ],
    "background": { "value": "#101014", "opacity": 1 }
  },
  "registeredComponents": {
    "heading-1": { /* ... */ },
    "paragraph": { /* ... */ },
    "button-primary": { /* ... */ }
  },
  "exportSettings": {
    "target": "nextjs",
    "includeComponents": true,
    "minify": false
  }
}
```

## Validation

All designs validated via Zod schema in `@ui-studio/shared/schemas/design.schema.ts`:

```typescript
import { designSchema, validateDesign } from '@ui-studio/shared';

const result = validateDesign(designJson);
if (result.success) {
  // Valid design
} else {
  // Handle validation errors
}
```
