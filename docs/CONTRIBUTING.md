# Contributing to INTEGRITY

Whether you're an AI agent, a collaborator, or a community member — this guide explains
exactly how to add things to the game without breaking existing systems.

---

## Development setup

```bash
git clone https://github.com/[username]/integrity
cd integrity
npm install
npm run dev      # http://localhost:5173
```

---

## Adding a new enemy type

1. **Create the class file:**
   ```
   src/entities/enemies/MyEnemy.ts
   ```

2. **Extend Enemy:**
   ```typescript
   import { Enemy } from '../Enemy';
   import type { EnemyStats } from '../../types/entities';

   export class MyEnemy extends Enemy {
     static readonly STATS: EnemyStats = {
       hp: 2,
       speed: 1.0,
       xpValue: 20,
       tier: 2,
       size: 1,       // relative to base (1.0 = normal)
       projectile: 'wrench-bolt', // or null
     };

     constructor(bus, store) {
       super(bus, store, MyEnemy.STATS);
     }

     /** Movement + attack behavior. Called every frame. */
     protected behavior(dt: number): void { ... }

     /** Self-contained canvas draw. No external state reads. */
     public draw(ctx: CanvasRenderingContext2D): void { ... }

     /** Called when this enemy takes a hit. Emit events here. */
     protected onHit(): void { ... }

     /** Called when HP reaches 0, before death animation. */
     protected onKill(): void { ... }
   }
   ```

3. **Register in EnemySystem factory:**
   ```typescript
   // src/systems/EnemySystem.ts
   import { MyEnemy } from '../entities/enemies/MyEnemy';

   const ENEMY_FACTORY: Record<EnemyType, EnemyConstructor> = {
     // ... existing ...
     'my-enemy': MyEnemy,
   };
   ```

4. **Add to EnemyType union:**
   ```typescript
   // src/types/entities.ts
   export type EnemyType = 'walker' | 'glitcher' | ... | 'my-enemy';
   ```

5. **Add to a chapter's wave config** (see CHAPTERS.md)

6. **Write a test:** `src/entities/enemies/MyEnemy.test.ts`
   - Test: spawns correctly
   - Test: takes damage correctly
   - Test: emits `enemy:killed` with correct payload

7. **Document in GAME_DESIGN.md** under "Enemies"

---

## Adding a new weapon type

Same pattern as enemies. Extend `Weapon` from `src/entities/Weapon.ts`.

Weapon must implement:
- `fire(target: Vec2): void` — spawn a projectile or apply instant effect
- `reload(word: string): void` — called when player types the reload word
- `draw(ctx: CanvasRenderingContext2D): void` — render on canvas
- `getReloadPrompt(): ReloadPrompt` — what to show the player
- `stats: WeaponStats`

---

## Adding a new upgrade

Upgrades are entries in the upgrade pool. No subclassing needed.

```typescript
// Add to src/data/upgrades.ts (global pool) or chapter's upgrades.ts
{
  id: 'unique-id',
  label: 'Upgrade Name',
  description: 'What it does. Be specific about numbers.',
  rarity: 'common' | 'uncommon' | 'rare' | 'legendary',
  category: 'weapon' | 'keyboard' | 'defense' | 'wild',
  effect: (store: StateStore, bus: EventBus) => {
    // Mutate store and/or emit events
    store.set('weaponDamageMultiplier', store.get('weaponDamageMultiplier') * 1.25);
  },
  condition?: (store: StateStore) => boolean, // optional: when to show this upgrade
}
```

---

## Adding a new event to EventBus

1. Add to `EventMap` in `src/core/EventBus.ts`
2. Document the payload type with a JSDoc comment
3. Update `docs/ARCHITECTURE.md` event map section
4. Ensure all existing subscribers still type-check

---

## Adding a chapter

See `docs/CHAPTERS.md` for the full chapter config contract.

Quick checklist:
- [ ] `src/chapters/my-chapter/index.ts` exports a `ChapterConfig`
- [ ] `worldHtml` is self-contained (no external resources)
- [ ] All element IDs referenced in `buildDegradableElements` exist in worldHtml
- [ ] All `weaponSlots` IDs exist as elements in worldHtml
- [ ] At least 3 sections defined
- [ ] Chapter registered in `src/chapters/registry.ts`

---

## Coding standards quick reference

- No `any` in TypeScript
- JSDoc on all `public` methods
- Max 300 lines per file
- No direct system-to-system calls — use EventBus
- Test files co-located with source files
- Commit format: `feat(scope): description`

Full conventions: `docs/CONVENTIONS.md`
