# INTEGRITY — Claude Code Agent Guide

> A browser-native tower-defense game where you defend a website's integrity from rogue machine bots.
> Built for Gamedev.js Jam 2026 (Theme: Machines). Designed for long-term expansion beyond the jam.

---

## Quick orientation

```
src/core/          → EventBus, GameLoop, StateStore, SceneManager (touch these carefully)
src/systems/       → Independent game systems (EnemySystem, XPSystem, etc.)
src/entities/      → Base classes + concrete enemies/weapons
src/chapters/      → Chapter configs (portfolio = Chapter 1)
src/ui/            → HUD, overlays, leaderboard
docs/              → Architecture, GDD, conventions (READ BEFORE CODING)
```

**Before touching any file, read:**
1. `docs/ARCHITECTURE.md` — the EventBus pattern is load-bearing; violating it breaks everything
2. `docs/CONVENTIONS.md` — TypeScript rules, naming, file limits
3. `docs/GAME_DESIGN.md` — source of truth for all mechanics

---

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Language | TypeScript (strict) | Collaboration, refactoring safety, AI agent context |
| Rendering | HTML5 Canvas (2 layers) + DOM manipulation | DOM degradation mechanic requires real DOM |
| Build | Vite | Fast HMR, single-file output for itch.io |
| Backend/Leaderboard | Convex | TypeScript-native backend, real-time reactive queries, zero SQL |
| Testing | Vitest | Same config as Vite |
| Linting | ESLint + Prettier | Enforced in CI |

**No game engine** (no Phaser, Pixi, etc.) — the DOM manipulation requirement makes engine abstractions fight us.

---

## Key commands

```bash
npm run dev        # Dev server with HMR
npm run build      # Single-file output to dist/ (for itch.io)
npm run test       # Vitest
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
```

---

## The one architectural rule that must never be broken

**Systems do not import or call each other directly.**

```typescript
// ❌ WRONG — EnemySystem calling XPSystem directly
xpSystem.addXP(enemy.xpValue);

// ✅ CORRECT — emit an event; XPSystem listens
this.bus.emit('enemy:killed', { enemy, position });
```

Every meaningful game event is an emit on `EventBus`. Systems subscribe to what they need.
See `docs/ARCHITECTURE.md` for the full event map.

---

## Adding things (quick reference)

**New enemy type:**
1. Create `src/entities/enemies/MyEnemy.ts` extending `Enemy`
2. Implement `behavior(dt)`, `draw(ctx)`, `onHit()`, `stats`
3. Register in `src/systems/EnemySystem.ts` factory map
4. Add to relevant chapter's wave config in `src/chapters/*/index.ts`
5. Document in `docs/GAME_DESIGN.md` under Enemy Types

**New weapon type:**
1. Create `src/entities/weapons/MyWeapon.ts` extending `Weapon`
2. Implement `fire()`, `reload()`, `draw(ctx)`, `stats`
3. Register in `src/systems/WeaponSystem.ts`
4. Add to upgrade pool if applicable

**New system:**
1. Create `src/systems/MySystem.ts` implementing `GameSystem` interface
2. Register in `src/core/GameLoop.ts`
3. Use only EventBus for inter-system communication

**New chapter:**
See `docs/CHAPTERS.md` — the chapter config contract is strict.

---

## TypeScript non-negotiables

- `strict: true` in tsconfig — no exceptions
- No `any` — use `unknown` + type guards
- All EventBus events typed in `src/core/EventBus.ts` → `EventMap` interface
- JSDoc on every `public` method (AI agents read these as context)
- Max 300 lines per file — split if exceeded
- No barrel files (`index.ts` re-exports) — explicit imports only

---

## Comments style

```typescript
// Single-line: explains WHY, not WHAT
// Good: // Enemies keep moving during levelup slowmo to maintain tension
// Bad:  // Move enemy

/**
 * JSDoc on all public methods.
 * @param dt - Delta time in milliseconds since last frame
 */
public update(dt: number): void { ... }

// TODO(feat): note future work with context
// FIXME(bug): note known bugs with repro steps
// DESIGN: note non-obvious game design decisions inline
```

---

## Git conventions

Branch naming: `feat/`, `fix/`, `system/`, `chapter/`, `docs/`, `refactor/`
Commit format: Conventional Commits — `feat(enemies): add Bomber bot with AOE explosion`

**Main branch is always deployable.** Work on feature branches. PRs as checkpoints.

---

## Mobile

The game does NOT support mobile. `src/core/DeviceGuard.ts` detects touch+small-screen
and renders the portfolio-only view with a "desktop required" message.
**Do not add mobile input handling anywhere in the codebase.**

---

## File ownership map

| File/System | Sensitivity | Notes |
|---|---|---|
| `src/core/EventBus.ts` | 🔴 Critical | Adding events = fine. Changing existing event signatures = coordinate |
| `src/core/StateStore.ts` | 🔴 Critical | State shape changes affect save/load + Convex schema |
| `src/core/GameLoop.ts` | 🟡 High | Frame timing is sensitive |
| `src/systems/*` | 🟢 Safe | Independently testable |
| `src/entities/*` | 🟢 Safe | Well-isolated |
| `src/chapters/*` | 🟢 Safe | Pure config, no engine coupling |
| `src/ui/*` | 🟢 Safe | Presentation only |

---

## Current status

See `docs/ROADMAP.md` for sprint tracking.
Chapter 1 (Portfolio) ships: **April 26, 2026** (Gamedev.js Jam deadline).
