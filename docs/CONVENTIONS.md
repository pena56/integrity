# INTEGRITY — Code Conventions

## TypeScript

```json
// tsconfig.json must include:
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true
  }
}
```

### Rules

| Rule | Example |
|---|---|
| No `any` | Use `unknown` + type guards, or precise union types |
| No non-null assertions (`!`) | Use optional chaining + null checks |
| Prefer `type` over `interface` for data shapes | `type Vec2 = { x: number; y: number }` |
| Use `interface` for things classes implement | `interface GameSystem { init(): void }` |
| All function params typed | No implicit `any` in callbacks |
| Return types on all `public` methods | Makes API scannable without reading bodies |
| Enums → const objects | `const Phase = { Start: 'start' } as const` |

---

## Naming

| Thing | Convention | Example |
|---|---|---|
| Files | `PascalCase.ts` for classes, `camelCase.ts` for modules | `EnemySystem.ts`, `eventTypes.ts` |
| Classes | `PascalCase` | `class BomberEnemy extends Enemy` |
| Interfaces/Types | `PascalCase` | `type DamageStage`, `interface GameSystem` |
| EventBus event names | `noun:verb` lowercase | `'enemy:killed'`, `'element:stage'` |
| Constants | `SCREAMING_SNAKE` | `MAX_ENEMIES`, `BASE_XP_MULTIPLIER` |
| Private class members | `_camelCase` | `_spawnTimer`, `_hp` |
| Public class members | `camelCase` | `position`, `currentStage` |
| CSS classes (game UI) | `g-kebab-case` prefix | `g-hud`, `g-weapon-slot`, `g-levelup` |
| CSS classes (portfolio) | `p-kebab-case` prefix | `p-hero`, `p-skills-grid` |
| CSS degradation classes | `d-stage-N` | `d-stage-0`, `d-stage-3` |

---

## File structure rules

- **Max 300 lines per file.** If exceeded, split by responsibility.
- **No barrel files** (`index.ts` that re-exports everything). Explicit imports only.
  - Why: AI agents trace imports directly; barrels obscure the source.
- **One class per file.** Utility functions can share a file if tightly related.
- **Test files** co-located: `EnemySystem.ts` → `EnemySystem.test.ts`

---

## Comments

```typescript
// Explains WHY, not WHAT. The code explains what.
// ✅ Good: // Slowmo instead of full pause keeps tension during level-up
// ❌ Bad:  // Set game speed to 0.2

/**
 * JSDoc on every public method and exported function.
 * Describe behavior, not implementation.
 *
 * @param dt - Delta time in milliseconds since last frame
 * @returns Whether the enemy successfully reached its target
 */
public update(dt: number): boolean { ... }

// TODO(feat/enemy-bomber): add friendly-fire damage radius visualization
// FIXME(bug): projectile sometimes passes through element on high dt frames
// DESIGN: Slowmo is 0.2x not 0 — enemies move during levelup to keep tension alive
// PERF: This pool is pre-allocated; never use `new` inside the render loop
```

---

## EventBus usage

```typescript
// Subscribing (in init())
this._unsubscribe = this.bus.on('enemy:killed', ({ enemy, position }) => {
  this._handleKill(enemy, position);
});

// Emitting
this.bus.emit('enemy:killed', { enemy: this, position: this.position });

// Always unsubscribe in destroy()
public destroy(): void {
  this._unsubscribe();
}
```

**Never** use EventBus outside of `init()` subscription setup and `destroy()` cleanup.
Emit from wherever the event originates. Subscribe in the system that reacts.

---

## Entity patterns

```typescript
// Enemy subclass minimum viable implementation
export class WalkerEnemy extends Enemy {
  static readonly STATS: EnemyStats = {
    hp: 1,
    speed: 1.3,
    xpValue: 10,
    tier: 1,
  };

  constructor(bus: EventBus, store: StateStore) {
    super(bus, store, WalkerEnemy.STATS);
  }

  /**
   * Walker behavior: beeline toward nearest destructible element.
   * Changes direction if blocked by weapon hitbox.
   */
  protected behavior(dt: number): void {
    // ... movement logic
  }

  /**
   * Visual: gear-headed stick figure with rolling animation.
   * All rendering must be self-contained — no external draw calls.
   */
  public draw(ctx: CanvasRenderingContext2D): void {
    // ... canvas drawing
  }

  protected onHit(): void {
    // Walker-specific on-hit reaction (flash, sound cue via emit)
  }
}
```

---

## Git

### Branch naming
```
feat/enemy-bomber
feat/weapon-css-injector
fix/projectile-collision-high-dt
system/xp-leveling
chapter/portfolio-section-3
docs/architecture-update
refactor/enemy-base-class
```

### Commit format (Conventional Commits)
```
feat(enemies): add Bomber bot with AOE detonation and countdown timer
fix(projectiles): prevent tunneling through elements at high delta time
docs(architecture): document DegradableElement stage contract
refactor(core): extract EventBus type map to separate file
system(xp): implement streak multiplier with 3-second reset window
```

### PR checklist
- [ ] `npm run typecheck` passes
- [ ] `npm run lint` passes
- [ ] New systems/entities have at least one unit test
- [ ] GAME_DESIGN.md updated if mechanics changed
- [ ] ARCHITECTURE.md updated if event map changed
- [ ] No `any`, no non-null assertions
- [ ] All public methods have JSDoc
