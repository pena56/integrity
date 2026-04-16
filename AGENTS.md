# INTEGRITY — Agent Instructions

This file guides AI coding agents working on this project.
Read this AND `CLAUDE.md` before making any changes.

---

## Project orientation (30-second version)

- Browser tower-defense game. TypeScript, Canvas + DOM hybrid, Vite, Convex.
- Systems communicate ONLY via EventBus. Never import one system from another.
- The DOM is the game world — real HTML gets damaged (CSS stripped away progressively).
- Enemies and projectiles are rendered on canvas overlaid on the DOM.
- Full design spec: `docs/GAME_DESIGN.md`. Architecture: `docs/ARCHITECTURE.md`.

---

## Before writing code

1. Check if a similar thing already exists. Search for the concept before creating.
2. Read the relevant system's file top-to-bottom if touching it.
3. Verify the EventMap in `src/core/EventBus.ts` — emit the right event, not a new one.
4. If adding a new event, add it to `EventMap` first.

---

## Decision rules

### When asked to add a new enemy
→ Follow `docs/CONTRIBUTING.md#adding-a-new-enemy-type` exactly.
→ Draw method must be self-contained — reads only `this.` state.
→ Behavior method emits events for damage dealt — does not directly mutate store.

### When asked to add a new mechanic
→ Ask: which existing system should own this?
→ If no existing system fits, create a new `GameSystem` in `src/systems/`.
→ New system must implement `init()`, `update(dt)`, `destroy()`.
→ Register in `src/core/GameLoop.ts` in the correct update order.

### When asked to fix a bug
→ Add a test that reproduces the bug first (in the co-located `.test.ts` file).
→ Fix the bug.
→ Verify the test passes.
→ Check that no other tests broke.

### When asked to change the StateStore shape
→ This is HIGH sensitivity. The store shape affects save/load and Convex schema.
→ Add new fields; avoid removing or renaming unless absolutely necessary.
→ Update `docs/ARCHITECTURE.md` → StateStore section.

### When asked to touch EventBus event names
→ Search the entire codebase for all usages of that event name.
→ If renaming, update all emitters AND all subscribers.
→ Update `docs/ARCHITECTURE.md` → EventMap.

---

## Things agents must never do

- Add `any` to TypeScript
- Call methods directly between systems (use EventBus)
- Mutate StateStore outside of `store.set()` / `store.batch()`
- Add `addEventListener` in any file other than `InputSystem.ts`
- Write DOM manipulation inside the render loop (queue it via events)
- Create files over 300 lines (split instead)
- Add mobile-specific input handling (game is desktop-only)
- Add external npm dependencies without flagging for human review

---

## Useful patterns to copy

### Emitting a typed event
```typescript
this.bus.emit('enemy:killed', {
  enemy: this,
  position: { x: this.position.x, y: this.position.y },
});
```

### Subscribing in init(), unsubscribing in destroy()
```typescript
private _unsubs: Array<() => void> = [];

public init(): void {
  this._unsubs.push(
    this.bus.on('enemy:killed', this._onEnemyKilled.bind(this)),
    this.bus.on('element:hit',  this._onElementHit.bind(this)),
  );
}

public destroy(): void {
  this._unsubs.forEach(fn => fn());
  this._unsubs = [];
}
```

### Reading state safely (no non-null assertions)
```typescript
const integrity = this.store.get('integrity');
if (integrity === undefined) return; // guard before use
```

### Pre-allocated object pool pattern (for NumberSystem, ProjectileSystem)
```typescript
// Create pool once at init
this._pool = Array.from({ length: 50 }, () => createFloatingNumber());

// Reuse objects — never `new` in update loop
private _getFromPool(): FloatingNumber | null {
  return this._pool.find(n => !n.active) ?? null;
}
```

---

## Common mistakes and how to avoid them

| Mistake | Correct approach |
|---|---|
| `import { XPSystem } from './XPSystem'` in EnemySystem | Emit `enemy:killed` event; XPSystem subscribes |
| `document.getElementById('hero').style.color = 'red'` in update loop | Queue DOM change via event; DegradationSystem applies it |
| `const x: any = ...` | Type precisely or use `unknown` + type guard |
| Creating `new Enemy()` in the render loop | Pre-allocate an object pool |
| Forgetting to unsubscribe in `destroy()` | Always use the `_unsubs` pattern above |
| Adding to `EventMap` without updating `ARCHITECTURE.md` | Update both simultaneously |

---

## Testing guidelines

```typescript
// src/systems/XPSystem.test.ts
import { describe, it, expect, vi } from 'vitest';
import { XPSystem } from './XPSystem';
import { EventBus } from '../core/EventBus';
import { StateStore } from '../core/StateStore';

describe('XPSystem', () => {
  it('awards XP when enemy:killed is emitted', () => {
    const bus = new EventBus();
    const store = new StateStore();
    const system = new XPSystem(bus, store);
    system.init();

    bus.emit('enemy:killed', { enemy: mockWalker(), position: { x: 0, y: 0 } });

    expect(store.get('playerXP')).toBe(10); // Walker base XP
  });
});
```

Mock enemies using a helper `mockEnemy(type, overrides)` in `src/test/helpers.ts`.
