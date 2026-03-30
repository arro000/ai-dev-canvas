# AI Dev Canvas

> Interactive infinite canvas for AI-powered software development ecosystem

## Tech Stack
- Next.js 15 (App Router, static export)
- TypeScript
- Tailwind CSS v4
- **PixiJS v8** — WebGL rendering engine
- **@pixi/react v8** — React bindings for PixiJS

## Commands
- `npm run dev` — dev server
- `npm run build` — production build (static to `out/`)
- `npm run lint` — eslint

## Architecture
- `src/types/` — TypeScript interfaces (CanvasNode, CanvasCluster, etc.)
- `src/data/canvas-data.ts` — all nodes and clusters (single source of truth)
- `src/components/canvas/` — PixiJS canvas components (SSR disabled via dynamic import)
- `src/components/ui/` — React overlay components (search, detail panel, toolbar, minimap, tooltip)
- `src/app/` — Next.js app router pages

## CRITICAL: SSR Rules
- PixiJS requires browser APIs (WebGL, canvas). ALL PixiJS components MUST be loaded with:
  ```tsx
  const PixiCanvas = dynamic(() => import('@/components/canvas/PixiCanvas'), { ssr: false });
  ```
- Never import pixi.js or @pixi/react in server components
- The main page.tsx must have "use client" directive

## PixiJS v8 + @pixi/react v8 Notes
- Use `@pixi/react` components: `<Canvas>`, `<Graphics>`, `<Text>`, `<Container>`
- Camera is a Container with position/scale props — update via React state
- For custom drawing, use `<Graphics>` with the `draw` callback
- Text rendering: use PixiJS `<Text>` for labels inside canvas, HTML overlays for rich content
- Event handling: use `pointerdown`, `pointermove`, `pointerup`, `pointerover`, `pointerout` on PixiJS components
- Set `eventMode="static"` on interactive elements

## Development Methodology

This project follows the ECC (Everything Claude Code) methodology.
Reference: https://github.com/affaan-m/everything-claude-code

### Key Practices
- Conventional commits (feat, fix, ci, docs, refactor)
- Feature branches: `bead/{BEAD_ID}-{title}`
- PR-based workflow with squash merge to main
- Verification before merge: build + lint
- Continuous deployment on main (Netlify)

### Canvas Data Model
All content is in `src/data/canvas-data.ts`. To add a node:
1. Define it in the `nodes` array with proper type and category
2. Add connections to/from related nodes
3. Verify it renders correctly

### Node Categories (Tasting Menu)
- **Starter** (amber #f59e0b) — Foundations: models, agents, prompt engineering, MCP
- **First Course** (blue #3b82f6) — Development: greenfield, spec-driven, dev loops
- **Main Course** (purple #8b5cf6) — Orchestration: multi-agent, context management
- **Dessert** (pink #ec4899) — Optimization: trajectory, prompt optimization, reuse

### Current Beads (Phase 1)
See beads.json for the full development plan. Currently implementing:
- BEAD-001: PixiJS core canvas with zoom/pan
- BEAD-002: Sticky note nodes
- BEAD-003: Clusters + connections
- BEAD-004: HTML overlays (toolbar, search, detail, tooltip)
- BEAD-005: Minimap
- BEAD-006: Keyboard navigation
- BEAD-007: Performance cleanup
- BEAD-008: Deploy v2
