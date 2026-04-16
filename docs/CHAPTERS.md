# INTEGRITY — Chapter Authoring Guide

A chapter is a self-contained configuration package. The engine loads a chapter and knows
how to run it without any engine-level changes. This document is the contract.

---

## Chapter file structure

```
src/chapters/my-chapter/
  index.ts          ← Chapter config object (main entry)
  world.html        ← The HTML for the "website being defended"
  world.css         ← Styles for the world HTML
  elements.ts       ← DegradableElement definitions
  sections.ts       ← Section/wave configs
  upgrades.ts       ← Chapter-specific upgrade pool additions
```

---

## ChapterConfig interface

```typescript
interface ChapterConfig {
  /** Unique identifier, used in URLs and leaderboard */
  id: string;

  /** Display name */
  title: string;

  /** Short description shown on chapter select screen */
  description: string;

  /** Ordered list of sections (levels) */
  sections: SectionConfig[];

  /** Upgrade pool entries specific to this chapter */
  upgrades: UpgradeEntry[];

  /**
   * HTML string for the world. Will be mounted in #world-container.
   * Should be self-contained — no external resources except fonts.
   */
  worldHtml: string;

  /** CSS string injected alongside world HTML */
  worldCss: string;

  /**
   * Factory function: given the mounted DOM, return DegradableElement instances.
   * Called after worldHtml is mounted. Use document.getElementById etc. here.
   */
  buildDegradableElements: () => DegradableElement[];

  /** Audio theme ID to load */
  audioTheme: string;

  /** Optional: runs once before the chapter starts (narrative, tutorial, etc.) */
  onChapterStart?: () => Promise<void>;

  /** Optional: runs after the chapter ends (win/lose cutscene etc.) */
  onChapterEnd?: (result: ChapterResult) => Promise<void>;
}
```

---

## SectionConfig interface

```typescript
interface SectionConfig {
  /** Matches a section element ID in worldHtml, e.g. 'hero', 'about' */
  id: string;

  /** Display name shown in HUD */
  displayName: string;

  /** Which element IDs are weapon mount points in this section */
  weaponSlots: string[];

  /** Which weapon types start pre-placed (others are earned via upgrades) */
  startingWeapons: WeaponType[];

  /** Enemy waves. Waves spawn sequentially; enemies within a wave spawn over time. */
  waves: WaveConfig[];

  /** Time limit in seconds (optional). 0 = no limit. */
  timeLimit?: number;

  /** Target clear time for speed bonus XP */
  speedBonusTarget?: number;
}

interface WaveConfig {
  /** Enemies in this wave. Each entry is [EnemyType, count]. */
  enemies: [EnemyType, number][];

  /** Seconds between spawns within this wave */
  spawnInterval: number;

  /** Seconds after previous wave cleared before this wave starts */
  delayAfterPrevious: number;
}
```

---

## DegradableElement stages

Each element needs exactly 4 stages defined. Stage 0 = full health, Stage 3 = destroyed.

```typescript
// Example: hero heading
new DegradableElement({
  el: document.getElementById('hero-name')!,
  hitsPerStage: 2, // takes 2 hits to advance each stage

  stages: [
    {
      // Stage 0: full glory
      classes: ['p-hero-name'],
      styles: {},
      showTagMarkup: false,
      transform: 'none',
    },
    {
      // Stage 1: font degrades, color flattens
      classes: ['p-hero-name', 'd-damaged'],
      styles: { fontFamily: 'serif', background: 'none', color: '#888' },
      showTagMarkup: false,
      transform: 'rotate(-1deg)',
    },
    {
      // Stage 2: raw tag visible, element sags
      classes: ['d-critical'],
      styles: { fontFamily: 'monospace', fontSize: '14px', color: '#555' },
      showTagMarkup: true,   // renders <h1> wrapper visually
      transform: 'rotate(-4deg) translateY(20px)',
    },
    {
      // Stage 3: fully stripped, collapsed on floor
      classes: ['d-destroyed'],
      styles: { fontFamily: 'monospace', fontSize: '13px', color: '#333', fontWeight: 'normal' },
      showTagMarkup: true,
      transform: 'rotate(-15deg) translateY(60px) translateX(-10px)',
    },
  ],
});
```

---

## Upgrade pool

Chapter-specific upgrades are merged with the global upgrade pool.

```typescript
// upgrades.ts
export const portfolioUpgrades: UpgradeEntry[] = [
  {
    id: 'portfolio-restore-hero',
    label: 'Restore Hero Section',
    description: 'Fully repair the hero heading element.',
    rarity: 'uncommon',
    category: 'defense',
    effect: (store, bus) => {
      bus.emit('element:repair', { elementId: 'hero-name' });
    },
    // Only appear if hero-name is damaged
    condition: (store) => store.get('elementStages')['hero-name'] > 0,
  },
];
```

---

## Chapter 1: Portfolio

Reference implementation. See `src/chapters/portfolio/`.

Sections:
1. **hero** — Name, title, CTA. Walkers only. Tutorial.
2. **about** — Bio, stats. Glitchers introduced.
3. **skills** — Skills grid. Wrench Bots. Mouse-drag linking unlocked.
4. **projects** — Project cards. Bombers, Cursor Thieves.
5. **contact** — Contact form. Boss: The Compiler.

---

## Community chapters (post-jam)

After the jam, the chapter format becomes public. Anyone can write a chapter for their own
website or a popular site clone. Community chapters live in a separate repo and are loaded
dynamically.

Requirements for a community chapter submission:
- Passes the chapter config TypeScript types (no `any`)
- All HTML/CSS is self-contained (no external CDN resources except Google Fonts)
- Includes at least 3 sections with unique wave configs
- Has been playtested at `integrity >= 60%` completion

See `CONTRIBUTING.md` for the submission process.
