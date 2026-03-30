# Product Requirements Document — AI Dev Canvas

## 1. Product Overview

AI Dev Canvas is an interactive infinite canvas (mega whiteboard) that helps senior developers understand, navigate, and operationalize the ecosystem of AI-assisted software development.

It combines:
- Structured knowledge (frameworks, tools, methodologies)
- Visual mapping (nodes, connections, flows)
- Interactive exploration (zoom, pan, expand, drag)
- Decision support (what to use, when, and why)

The core idea: transform fragmented knowledge into a visual, navigable, and actionable system — rendered at 60fps via PixiJS WebGL.

---

## 2. Problem Statement

Senior developers face a fragmented AI development landscape:
- Knowledge scattered across blogs, docs, Twitter, GitHub
- Difficult to determine which tool/approach fits which problem
- No unified mental model of the ecosystem
- Poor onboarding into new tools (Cursor, Claude Code, etc.)
- Risk of under-engineering or over-engineering

---

## 3. Vision

The default mental map for AI-powered software development — explore visually, decide fast, learn by navigating.

---

## 4. Goals

### Primary
- Centralize knowledge into a single navigable interface
- Enable fast decision-making ("what should I use?")
- Reduce cognitive overload with progressive disclosure

### Secondary
- Accelerate onboarding to AI tools
- Encourage best practices
- Enable continuous learning

---

## 5. Target Users

### Primary
- Senior developers, Staff engineers, Tech leads, AI-native developers

### Secondary
- Mid-level developers transitioning to AI workflows
- Indie hackers building fast with AI

---

## 6. Value Proposition

"A visual operating system for AI-powered development: explore, decide, and build faster with clarity."

---

## 7. Core Experience Structure

The canvas is structured as a "tasting menu" metaphor:

### Starters — Foundations
- Models (ChatGPT, Claude, Gemini, etc.)
- Dev agents (Copilot, Cursor, Aider, etc.)
- Prompt engineering
- Tools & skills
- MCP (Model Context Protocol)
- Environments (sandbox vs production)

### First Course — Development
- Greenfield development
- Working with existing codebases
- Spec-driven development
- Dev loops (plan → generate → test → fix)
- Project memory systems

### Main Course — Orchestration
- Context management
- Multi-agent systems
- Sub-agents (planner, coder, reviewer, tester)
- Git worktrees
- Parallel workflows

### Dessert — Optimization
- Trajectory engineering
- Prompt optimization
- Workflow reuse
- Resource management

---

## 8. Key Features (MVP + Enhanced)

### 8.1 Infinite Canvas Engine (PixiJS v8)
- WebGL-accelerated rendering via PixiJS
- Smooth 60fps zoom and pan with momentum
- Spatial navigation with eased transitions
- Cluster-based organization with ambient backgrounds
- Mini-map navigation with viewport indicator
- Keyboard navigation (arrows, +/-, /, Tab, Escape)

### 8.2 Interactive Nodes (Post-it Style)
Each concept rendered as a textured sticky note:
- Title with category-colored header
- Short explanation body
- Expandable deep dive (detail panel)
- Links to related nodes (clickable)
- Tags (tool, pattern, concept, workflow)
- Difficulty badge (beginner/intermediate/advanced/expert)
- Hover: glow effect + tooltip preview
- Selected: highlight ring + detail panel
- Draggable repositioning

### 8.3 Visual Relationships
- Animated bezier connections between nodes
- Flow direction via animated dashes
- Connection color by relationship type
- Opacity varies by distance (fade far connections)

### 8.4 Search & Filter
- Real-time text search across titles, summaries, tags
- Canvas dims non-matching nodes
- Match count indicator
- Category filter toggles
- Difficulty layer toggle

### 8.5 Minimap
- Bottom-right corner overview
- All nodes as colored dots
- Viewport rectangle indicator
- Click-to-navigate

### 8.6 Decision Engine (Phase 2)
- Predefined scenarios with guided paths
- Node highlighting along workflow

---

## 9. UX / UI Design

### Design Principles
- Dark theme, vibrant accents
- Playful but structured
- Dense but navigable
- Visual-first, text-second

### Visual Elements
- Sticky notes with subtle paper texture (generated via PixiJS Graphics)
- Animated bezier connectors with flow particles
- Ambient glow around clusters
- Smooth camera transitions
- Category color coding throughout

### Interactions
- Mouse wheel zoom (centered on cursor)
- Click-drag pan
- Click node to select → detail panel
- Drag node to reposition
- Hover node → glow + tooltip
- Keyboard shortcuts throughout

---

## 10. Technical Architecture

### Frontend Stack
- **Next.js 15** (App Router, TypeScript)
- **PixiJS v8** — WebGL rendering engine
- **@pixi/react** — React bindings for PixiJS (React 19 compatible)
- **Tailwind CSS v4** — UI elements outside canvas (toolbar, panels)

### Rendering Architecture
```
Next.js (SSR-safe)
  └─ page.tsx (client component)
       ├─ <Canvas> from @pixi/react (WebGL context)
       │    ├─ Camera (zoom/pan controller)
       │    ├─ Background layer (grid + clusters)
       │    ├─ Connections layer (animated arrows)
       │    ├─ Nodes layer (sticky notes)
       │    └─ Minimap layer (overview)
       ├─ Toolbar (HTML/Tailwind overlay)
       ├─ SearchBar (HTML/Tailwind overlay)
       ├─ NodeDetail (HTML/Tailwind side panel)
       └─ Tooltip (HTML/Tailwind overlay)
```

### Key Design Decisions
- **PixiJS over Konva**: WebGL performance, better particle effects, smoother animations
- **@pixi/react over raw PixiJS**: Declarative React integration, easier state management
- **HTML overlays for text**: HTML is better for rich text (markdown, links) than canvas text
- **Dynamic import with ssr: false**: PixiJS requires browser APIs (WebGL)

### Data Model
- Node-based graph structure in TypeScript
- Positions, connections, metadata as static data
- Filter state managed in React
- Camera state (position, zoom) managed in PixiJS

### Deployment
- Netlify (static export via Next.js)
- GitHub Actions CI/CD

---

## 11. Content System

### Content Types
- Concepts, Tools, Patterns, Workflows, Case studies

### Content Properties
- Summary, Deep explanation, When to use, When NOT to use, Trade-offs

### Current Content
- 20 curated nodes across 4 categories
- 4 cluster groups
- Directed connections between related nodes

---

## 12. Product Roadmap

### Phase 1 — MVP (Current Focus)
- [x] Project bootstrap (Next.js, CI/CD, deploy)
- [ ] PixiJS canvas engine with zoom/pan
- [ ] Sticky note nodes with category colors
- [ ] Cluster backgrounds with labels
- [ ] Animated bezier connections
- [ ] Minimap with viewport indicator
- [ ] Search bar with canvas highlighting
- [ ] Node detail side panel
- [ ] Hover tooltip
- [ ] Category filter toolbar
- [ ] Keyboard navigation

### Phase 2
- Guided paths (step-by-step node highlighting)
- Decision engine UI (predefined scenarios)
- 15+ additional content nodes
- Node drag repositioning
- Difficulty layer filtering

### Phase 3
- AI-powered search (semantic)
- Dynamic recommendations
- Saved views / bookmarks
- Mobile/touch support

### Phase 4
- Team collaboration
- Export to docs/slides
- Plugin ecosystem
- API access

---

## 13. Success Metrics

- Session duration
- Nodes explored per session
- Search usage
- Return users
- Page load performance (< 2s first paint)

---

## 14. Risks & Mitigations

| Risk | Mitigation |
|------|-----------|
| Information overload | Progressive disclosure, zoom-based detail |
| PixiJS SSR issues | Dynamic import with ssr: false |
| Performance with many nodes | PixiJS WebGL culling, object pooling |
| Content obsolescence | Modular data structure, easy updates |
