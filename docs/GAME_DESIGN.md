# INTEGRITY — Game Design Document

**Genre:** Browser tower-defense / roguelike hybrid  
**Platform:** Desktop browser only (Chrome, Firefox, Safari, Edge)  
**Theme:** Machines (Gamedev.js Jam 2026)  
**Engine:** Custom (vanilla TypeScript + Canvas + DOM)

---

## Core concept

Your portfolio (or any website) is a living machine. Each section is a system of styled
components — running processes, live connections. Rogue bot machines are trying to disassemble
it back into raw code.

You defend the portfolio by deploying machine weapons (towers) that auto-fire at enemies,
then use your keyboard and mouse to fuel, upgrade, and link those weapons mid-fight.

**The "Machines" theme hook:** Every element IS a machine. The heading is a typesetting machine.
The nav is a routing machine. The contact form is an input-processing machine. The enemies are
rogue processes trying to revert these machines to their raw HTML state.

---

## Win condition & scoring

### Integrity System
- Website starts at **100% integrity**
- Integrity decreases as elements are damaged and enemies escape
- Integrity hits 0% → **run ends immediately** (lose state)
- Clear all sections → **final integrity % = run score**
- Score submitted to global leaderboard (Convex, per chapter)

### Integrity changes

| Event | Delta |
|---|---|
| Element loses a damage stage | -2% |
| Element fully destroyed | -5% (total -11% from full) |
| Enemy escaped | -1% |
| Projectile hits element | -0.5% to -2% (by type) |
| Weapon destroyed | -3% |
| Section cleared | +2% |
| Section cleared — all elements intact | +5% bonus |

### Score ranks
- S: 90–100%
- A: 70–89%
- B: 50–69%
- C: 1–49%

---

## Level structure

One level = one portfolio section, **full viewport, no scroll.**
The section is the arena. Enemies spawn from edges; weapons are placed in fixed slots.

| Level | Section | New mechanic introduced |
|---|---|---|
| 1 | Hero | Tutorial. Typing reload. Walkers only. |
| 2 | About | Glitchers. Text corruption. |
| 3 | Skills | Mouse-drag weapon linking. Wrench Bots. |
| 4 | Projects | Bombers. Cursor Thieves. Phantoms. |
| 5 | Contact | Boss: The Compiler. All enemy types. |

**Between sections:** Brief "System Secured" pause → upgrade screen (3 choices) → next section.

---

## XP & leveling

XP runs **continuously throughout the chapter** — leveling mid-fight is intentional.

### XP sources
| Source | XP |
|---|---|
| Walker kill | 10 |
| Glitcher kill | 15 |
| Wrench Bot kill | 20 |
| Splitter kill (parent) | 25 |
| Bomber kill | 40 |
| Cursor Thief kill | 30 |
| Phantom kill | 35 |
| Boss phase cleared | 100 |
| Perfect word typed | +5 bonus |
| Section cleared (all elements intact) | +50 bonus |
| Speed clear (under target time) | +100 bonus |

### XP curve
`xpToNextLevel = Math.floor(100 * Math.pow(1.35, currentLevel))`

Level cap per chapter run: ~12–15 (naturally reached on a full clear).

### Level-up behavior
- Game slows to **20% speed** (not full pause — enemies still move)
- Level-up overlay slides in: 3 upgrade cards
- Player picks one → full speed resumes
- Duration: player-controlled (no timer), but enemies continue at 20% speed

### Streak system
**Kill streak:** Consecutive kills within 3 seconds.
- ×2 at 3 kills, ×3 at 6, ×4 at 10, GODMODE at 15+
- XP multiplier applies to all kills during streak
- Streak broken by: 3s gap OR taking integrity damage

**Typing streak:** Consecutive perfect words typed (no typos).
- At 5-word streak: all weapons +50% fire rate for 8 seconds
- Broken by: any typo OR a sabotaged key causing wrong char

Both streaks display as floating UI numbers and affect the NumberSystem's visual output.

---

## Enemies

All enemies are canvas-rendered. Visual style: geometric/machine aesthetic (not pixel-art).

### Walker Bot
- **Tier:** 1 | **HP:** 1 | **Speed:** 1.3× base
- **Goal:** Reach and melee-attack a destructible element.
- **Projectile:** Short-range orange bolt when within weapon range but blocked.
- **XP:** 10

### Glitcher Bot
- **Tier:** 1 | **HP:** 1 | **Speed:** 1.6× base
- **Goal:** Reach an element and inject corruption (text scrambles, colors invert).
- **Effect:** Doesn't deal HP damage but scrambles reload prompts → harder to type.
- **Projectile:** Cyan zigzag signal. On hit: scrambles target text for 4 seconds.
- **XP:** 15

### Wrench Bot
- **Tier:** 2 | **HP:** 2 | **Speed:** 0.9× base
- **Goal:** Targets weapons exclusively. On reach: disables weapon for 8 seconds.
- **Projectile:** Orange wrench bolt → reduces weapon reload meter by 50%.
- **XP:** 20

### Splitter Bot
- **Tier:** 2 | **HP:** 1 (but splits on first hit)
- **Goal:** Normal element targeting. On first hit: splits into 2× smaller fast bots.
- **Counter:** Don't shoot until positioned near a weapon, not near elements.
- **XP:** 25 (parent) + 5 each (children)

### Bomber Bot
- **Tier:** 3 | **HP:** 4 | **Speed:** 0.4× base | **Size:** 2× normal
- **Goal:** Selects one element at spawn, beelines for it. Never retargets.
- **On arrival:** 1.5s detonation countdown (flashing + audio cue).
- **AOE explosion:** Target element −2 stages, nearby elements −1 stage, nearby weapons −30% reload.
- **Warning:** HUD shows "BOMBER INBOUND" on spawn. Edge arrow indicator points to it.
- **Friendly fire:** Explosion damages nearby enemies too (emergent mechanic).
- **Counter:** Freeze (Debugger), slow (CSS Injector), or burst-kill before arrival.
- **XP:** 40

### Cursor Thief
- **Tier:** 3 | **HP:** 2 | **Speed:** 2.1× base
- **Goal:** Approaches player's cursor. On proximity: steals cursor.
- **While stolen:** Fake cursor moves erratically. Real mouse drag/click blocked.
- **Escape:** Rapidly shake mouse (high velocity) to break free.
- **Counter:** Kill before it reaches cursor range. Or shake free + kill.
- **XP:** 30

### Phantom
- **Tier:** 3 | **HP:** 2 | **Invincibility window:** every 3 seconds
- **Goal:** Semi-transparent. Goes fully invisible before striking.
- **Counter:** Debugger weapon freezes it in visible state. Or time shots to invincibility gaps.
- **XP:** 35

### The Compiler (Boss — Level 5)
A towering server-rack entity with three phases:
- **Phase 1:** Spawns minion waves while attacking with projectile burst.
- **Phase 2:** Direct sweeping arm attack on elements. Requires coordinated weapon fire.
- **Phase 3:** Attempts to submit the contact form with garbage data (special game event).
- **HP:** 30 (10 per phase) | **XP:** 300 total

---

## Weapons

Weapons are placed in fixed slots per section. Auto-fire at nearest enemy.
Player must actively **reload** via typing to keep them firing.

### Firewall Tower
- **Unlocked:** Level 1 (starter)
- **Fire rate:** Medium | **Damage:** 1
- **Reload mechanic:** Type the displayed word (web terms: `CORS`, `fetch`, `async`, `const`)
- **Upgrade paths:** Burst fire, piercing shots, +range

### CSS Injector
- **Unlocked:** Level 1 (starter)
- **Fire rate:** Slow | **Damage:** 0.5
- **Effect:** Hit enemies slow by 40% for 3 seconds (`animation: spin` visual)
- **Reload mechanic:** Type a valid CSS property+value (e.g., `opacity:0`)
- **Upgrade paths:** Longer slow, AOE slow, +damage

### Linter
- **Unlocked:** Level 2
- **Fire rate:** Passive (marks, doesn't shoot)
- **Effect:** Marks enemies — marked take +50% damage from all weapons
- **Reload mechanic:** Identify the "error" in a scrambled 3-line snippet (click it)
- **Upgrade paths:** Multi-mark, faster scan, damage-on-mark

### Compiler Cannon
- **Unlocked:** Level 3
- **Fire rate:** Slow charge, powerful burst
- **Reload mechanic:** Type a function signature shown on display. Partial = partial power.
- **Upgrade paths:** Overcharge multiplier, AOE blast, auto-charge

### Debugger
- **Unlocked:** Level 3
- **Effect:** Freezes one enemy for 5 seconds. Only way to reliably hit Phantoms.
- **Reload mechanic:** Click the buggy line in a 3-line code snippet
- **Upgrade paths:** Longer freeze, AOE freeze, debug-on-kill

### Git Push (Nuke)
- **Unlocked:** Level 4 upgrade choice
- **One-time use per section**
- **Effect:** Massive AOE damage to all enemies
- **Activation:** Type `git push --force` exactly (not shown — player must know it)
- **Risk:** 20% chance of backfire — disables all weapons for 5 seconds

---

## Input mechanics

### Typing — weapon reload
Each weapon shows a floating prompt. Player types it to reload.
Multiple weapons need reloading simultaneously → triage is a core skill.
Word difficulty scales by level: `fetch` → `Promise.resolve()` → `useEffect(()=>{},[])`.

### Typing — combo words (discoverable)
Typed anytime, not tied to a weapon:
- `CACHE` → all enemies slow 3s
- `DEBUG` → Phantoms revealed 3s
- `REFACTOR` → repairs 1 damaged element
- `DEPLOY` → 5s global +25% weapon damage

These are hinted in the level UI but not forced. Discovery = rewarding.

### Mouse — weapon linking
Drag a wire between two weapons to link them. Linked weapons share ammo pools + fire
simultaneously when either reloads. Max 2 links per section. Visual: glowing circuit trace.

### Mouse — code token pickup
Floating code fragments (dropped by killed enemies) drift across the screen.
Drag into a weapon slot → instantly charges that weapon.

### Mouse — emergency repair
Click a Stage 3 element rapidly (5 clicks in 2s) to hold it at Stage 3.
Prevents full destruction. Limited to 3 uses per section.

### Mouse — projectile intercept
Click a projectile in flight to intercept it manually (+5 XP per intercept).
Firewall tower auto-intercepts nearby projectiles passively.

---

## Sabotage (enemies attacking player input)

| Type | Trigger | Effect | Counter |
|---|---|---|---|
| Key swap | Glitcher reaches screen edge | 2 keys permanently swapped (visually shown on keyboard widget) | Kill Glitcher OR manually re-learn swapped layout |
| Sticky key | Any tier-2+ enemy survives 30s | One key repeats continuously | Click stuck key on keyboard widget |
| Prompt scramble | Glitcher attacks near a weapon | Reload word letters shuffled | Mental unscramble or kill Glitcher |
| Cursor drift | Cursor Thief within 200px | Cursor trails with lag + overshoot | Kill enemy; fades in 6s |
| Cursor steal | Cursor Thief close to cursor | Fake cursor takes over; dragging impossible | Shake mouse fast (velocity trigger) |

Max 3 simultaneous key swaps. Sabotage state is visible on the keyboard widget in the HUD.

---

## Degradation system

Each destructible element has 4 damage stages:

| Stage | HP | Appearance |
|---|---|---|
| 0 (full) | Full | Styled as designed — custom font, gradient, animations |
| 1 (damaged) | -1 hit | CSS starts failing — font fallback, gradient gone, slight tilt |
| 2 (critical) | -2 hits | Raw HTML tag wrappers visible around content. Element starts to sag. |
| 3 (destroyed) | -3 hits | Unstyled. Plain text. Element collapses "to the floor" — rotated, at bottom of layout space |

Transitioning to Stage 3 emits `element:destroyed` → integrity penalty → shake + floater.

Elements can be repaired by upgrade choice "Restore" or via `REFACTOR` combo word.

---

## Roguelike upgrade system

Upgrades are drawn from a weighted pool. 3 shown per level-up and per section-clear.

### Upgrade categories
- **Weapon:** +fire rate, +damage, +range, unlock new weapon type, add secondary effect
- **Keyboard:** shorter reload words, larger typo tolerance, word prediction assist
- **Defense:** +1 stage buffer on all elements, restore one element, element shield
- **Wild:** Overclock (2× fire rate, can't type for 20s), Firewall Patch (clears all sabotage), Fork (decoy enemy)
- **Synergy:** unlocked after certain other upgrades — powerful combos

### Synergies
- Linter + Compiler Cannon → Cannon targets all marked enemies simultaneously
- CSS Injector slow + Bomber → slow gives time to kill Bomber or position explosion
- Typing streak 5+ + Keyboard upgrade → typing streak threshold drops to 3 words

---

## Leaderboard

Backend: Convex (TypeScript-native, real-time reactive queries)

All backend logic lives in `convex/` at the repo root alongside `src/`.
No SQL, no REST endpoints — Convex functions are TypeScript all the way through.

### Schema (`convex/schema.ts`)
```typescript
import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export default defineSchema({
  scores: defineTable({
    playerName: v.string(),
    chapter:    v.string(),    // 'portfolio'
    integrity:  v.number(),    // 0–100
    kills:      v.number(),
    level:      v.number(),
    durationMs: v.number(),
  }).index('by_chapter_integrity', ['chapter', 'integrity']),
});
```

### Mutation — submit score (`convex/leaderboard.ts`)
```typescript
export const submitScore = mutation({
  args: {
    playerName: v.string(),
    chapter:    v.string(),
    integrity:  v.number(),
    kills:      v.number(),
    level:      v.number(),
    durationMs: v.number(),
  },
  handler: async (ctx, args) => {
    // Server-side anti-cheat — client cannot bypass this
    if (args.integrity < 0 || args.integrity > 100) return;
    if (args.playerName.trim().length === 0) return;
    await ctx.db.insert('scores', args);
  },
});
```

### Query — fetch top scores (`convex/leaderboard.ts`)
```typescript
export const getTopScores = query({
  args: { chapter: v.string() },
  handler: async (ctx, { chapter }) =>
    ctx.db
      .query('scores')
      .withIndex('by_chapter_integrity', q => q.eq('chapter', chapter))
      .order('desc')
      .take(100),
});
```

### Real-time on win screen
Convex queries are reactive by default. The leaderboard on the win screen
automatically updates when any player submits a score — no websocket setup needed.

```typescript
// In the win screen UI
const topScores = useQuery(api.leaderboard.getTopScores, { chapter: 'portfolio' });
// topScores re-renders automatically when new scores arrive
```

### Setup
```bash
npx convex dev   # starts local Convex dev server + pushes schema
```
Env var needed: `VITE_CONVEX_URL` (from Convex dashboard).

Submitted on chapter completion. Leaderboard shows top 100 per chapter. Player's own rank highlighted.

---

## Mobile

Not supported. `DeviceGuard` detects `navigator.maxTouchPoints > 0 && window.innerWidth < 1024`.
Mobile visitors see: full styled portfolio + tasteful overlay "INTEGRITY is desktop-only."
No game systems initialise on mobile.
