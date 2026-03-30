# AI Dev Canvas

> Interactive infinite canvas for AI-powered software development ecosystem

## Tech Stack
- Next.js 15 (App Router, static export)
- TypeScript
- Tailwind CSS v4
- react-konva (canvas rendering)

## Commands
- `npm run dev` — dev server
- `npm run build` — production build (static to `out/`)
- `npm run lint` — eslint

## Architecture
- `src/types/` — TypeScript interfaces (CanvasNode, CanvasCluster, etc.)
- `src/data/canvas-data.ts` — all nodes and clusters (single source of truth)
- `src/components/canvas/` — Konva-based canvas components (SSR disabled)
- `src/components/ui/` — React overlay components (search, detail panel, toolbar)
- `src/app/` — Next.js app router pages

## Development Methodology

This project follows the ECC (Everything Claude Code) methodology.
Reference: https://github.com/affaan-m/everything-claude-code

### Key Practices
- Conventional commits (feat, fix, ci, docs, refactor)
- Feature branches: `bead/{BEAD_ID}-{title}`
- PR-based workflow with squash merge to main
- Verification before merge: build + lint
- Continuous deployment on main (Netlify)
- Bead-driven development: each implementable unit is one branch + one PR

### Canvas Data Model
All content is in `src/data/canvas-data.ts`. To add a node:
1. Define it in the `nodes` array with proper type and category
2. Add connections to/from related nodes
3. Verify it renders correctly

### Node Categories (Tasting Menu)
- **Starter** (amber) — Foundations: models, agents, prompt engineering, MCP
- **First Course** (blue) — Development: greenfield, spec-driven, dev loops
- **Main Course** (purple) — Orchestration: multi-agent, context management
- **Dessert** (pink) — Optimization: trajectory, prompt optimization, reuse
