# INTEGRITY — Architecture

## Guiding principle

The DOM is the game world. This is architecturally unlike any standard game engine.
Real HTML elements get damaged. Real CSS gets stripped. The browser IS the renderer for the
"world" layer. Canvas renders entities (enemies, projectiles, effects) on top.

This constraint is a feature, not a bug — it's what makes the game unique.

---

## Layer diagram

```
z-index: 900  │  UI overlays (HUD, upgrade screen, leaderboard)      DOM
z-index: 500  │  Entity canvas (enemies, projectiles, numbers)        CANVAS
z-index: 400  │  Effects canvas (background particles, shockwaves)    CANVAS
z-index: 1    │  Portfolio world (real HTML, degradable elements)     DOM
z-index: 0    │  Body / background                                    DOM
```

Canvas layers use `pointer-events: none` so DOM elements remain clickable beneath them.

---

## Core systems

### EventBus

The central nervous system. All inter-system communication goes through it.

```typescript
interface EventMap {
  // Enemy events
  'enemy:spawned':   { enemy: Enemy };
  'enemy:hit':       { enemy: Enemy; damage: number; position: Vec2 };
  'enemy:killed':    { enemy: Enemy; position: Vec2 };
  'enemy:escaped':   { enemy: Enemy };

  // Element (DOM) events
  'element:hit':     { element: DegradableElement; damage: number };
  'element:stage':   { element: DegradableElement; stage: DamageStage };
  'element:destroyed': { element: DegradableElement };
  'element:repair':  { element: DegradableElement };

  // Weapon events
  'weapon:fired':    { weapon: Weapon; target: Vec2 };
  'weapon:hit':      { weapon: Weapon; damage: number };
  'weapon:destroyed': { weapon: Weapon };
  'weapon:reload':   { weapon: Weapon; word: string; perfect: boolean };

  // Player progression
  'player:xp':       { amount: number; source: XPSource };
  'player:levelup':  { level: number };
  'player:streak':   { kills: number; multiplier: number };
  'player:upgrade':  { upgrade: Upgrade };

  // Integrity
  'integrity:change': { delta: number; current: number; source: IntegritySource };
  'integrity:zero':   {};

  // Input
  'input:wordtyped':  { word: string; weaponId: string | null };
  'input:draglink':   { fromWeaponId: string; toWeaponId: string };
  'input:click':      { position: Vec2 };
  'input:mouseshake': { velocity: number };

  // Scene
  'scene:sectionstart': { sectionId: string };
  'scene:sectionclear': { sectionId: string; integrity: number };
  'scene:chapterend':   { integrity: number };

  // Projectiles
  'projectile:fired':  { projectile: Projectile };
  'projectile:hit':    { projectile: Projectile; target: 'element' | 'weapon' | 'intercepted' };

  // Sabotage (enemy attacks on input)
  'sabotage:keyswap':   { keyA: string; keyB: string };
  'sabotage:sticky':    { key: string };
  'sabotage:cursordrag': { intensity: number };
  'sabotage:cursorsteal': {};
  'sabotage:cleared':   { type: string };
}
```

**Rule: never add `any` to EventMap.** If a new event needs a payload, type it fully.

---

### GameSystem interface

Every system implements this:

```typescript
interface GameSystem {
  /** Called once on engine boot, after EventBus and StateStore are ready */
  init(): void;

  /** Called every frame. dt = milliseconds since last frame */
  update(dt: number): void;

  /** Called on scene/chapter teardown. Remove all event listeners here. */
  destroy(): void;
}
```

Systems register with GameLoop on construction. GameLoop calls `update(dt)` on all
registered systems in a fixed order each frame.

**System update order matters:**
1. InputSystem (capture intent)
2. EnemySystem (move enemies, check attacks)
3. WeaponSystem (fire, reload logic)
4. ProjectileSystem (move projectiles, collisions)
5. DegradationSystem (apply DOM changes from queued events)
6. XPSystem (process kills, award XP)
7. NumberSystem (animate floating numbers) — render only
8. AudioSystem (trigger sounds from events) — render only

---

### StateStore

Single source of truth. Fully serializable.

```typescript
interface GameState {
  // Run state
  phase: 'start' | 'playing' | 'levelup' | 'between' | 'gameover' | 'win';
  integrity: number;           // 0-100
  chapter: string;             // 'portfolio'
  sectionIndex: number;

  // Player progression
  playerLevel: number;
  playerXP: number;
  playerXPToNext: number;
  kills: number;
  streakCount: number;
  streakMultiplier: number;
  upgrades: Upgrade[];

  // Enemies (runtime, not saved)
  enemies: Enemy[];
  projectiles: Projectile[];

  // Weapons (runtime)
  weapons: Map<string, Weapon>;
  weaponLinks: [string, string][];  // pairs of linked weapon IDs

  // Sabotage state
  keySwaps: Map<string, string>;
  stickyKeys: Set<string>;
  cursorStolenBy: string | null;  // enemy ID or null
}
```

Accessing state: `store.get('integrity')` — never mutate state directly.
Mutating state: `store.set('integrity', 80)` — triggers a reactive update.
Batch mutations: `store.batch(() => { ... })` — fires change events once after all mutations.

---

### DegradableElement

The core of the game's visual identity. Each destructible DOM node is wrapped in one of these.

```typescript
interface DamageStage {
  /** CSS classes applied at this stage */
  classes: string[];
  /** Inline styles applied (for things classes can't easily express) */
  styles: Partial<CSSStyleDeclaration>;
  /** Whether to show the raw HTML tag wrapper visually */
  showTagMarkup: boolean;
  /** Transform for the "fallen" effect (stage 3-4) */
  transform?: string;
}

class DegradableElement {
  readonly el: HTMLElement;
  readonly stages: [DamageStage, DamageStage, DamageStage, DamageStage]; // full → destroyed
  currentStage: 0 | 1 | 2 | 3;
  hp: number; // hits remaining until next stage

  // ...
}
```

The chapter config defines the 4 stages for each element. The engine just calls `hit()`.

---

## Data flow example: enemy killed

```
EnemySystem detects enemy HP = 0
  → enemy.onKill() triggers death animation
  → bus.emit('enemy:killed', { enemy, position })
      ↓
  XPSystem hears it     → awards XP, checks level-up
  NumberSystem hears it → spawns "+10 XP" floater at position
  AudioSystem hears it  → plays kill sound
  EnemySystem (next frame) → removes enemy from pool
```

No direct coupling. Any system can react to any event with zero changes to emitter.

---

## Chapter config contract

See `docs/CHAPTERS.md`. A chapter provides:
- The HTML/CSS for the "world" to be defended
- Array of `DegradableElement` definitions
- Ordered sections with wave configs
- Upgrade pool
- Enemy weights per section

The engine never hardcodes chapter-specific logic. If something only applies to one chapter,
it lives in that chapter's config/hooks, not in a system.

---

## Performance constraints

- Entity canvas: batch all draw calls per frame, one `ctx.save/restore` per entity type
- DOM manipulation: never in the render loop — queue DOM changes as events, apply in `DegradationSystem.update()`
- Projectiles: ballistic only (no pathfinding), max 60 in flight at once (pool pre-allocated)
- Floating numbers: pool of 50 objects, recycled not created
- Target: 60fps with 30 active enemies + 40 projectiles + 20 floating numbers
