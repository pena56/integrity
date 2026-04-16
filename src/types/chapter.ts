import type { DegradableElement } from './entities';
import type { EventBus } from '../core/EventBus';
import type { StateStore } from '../core/StateStore';

export type EnemyType =
  | 'walker'
  | 'glitcher'
  | 'wrench-bot'
  | 'splitter'
  | 'bomber'
  | 'cursor-thief'
  | 'phantom'
  | 'compiler';

export type WeaponType = 'firewall' | 'css-injector' | 'linter' | 'compiler-cannon' | 'debugger' | 'git-push';

export type WaveConfig = {
  /** Enemies spawned in this wave: [type, count] pairs. */
  enemies: [EnemyType, number][];
  /** Seconds between individual spawns within the wave. */
  spawnInterval: number;
  /** Seconds after the previous wave is cleared before this one starts. */
  delayAfterPrevious: number;
};

export type SectionConfig = {
  /** Matches the section element id in worldHtml, e.g. 'p-hero'. */
  id: string;
  displayName: string;
  weaponSlots: string[];
  startingWeapons: WeaponType[];
  waves: WaveConfig[];
  timeLimit?: number;
  speedBonusTarget?: number;
};

export type ChapterResult = {
  integrity: number;
  kills: number;
  level: number;
  durationMs: number;
};

export type UpgradeEntry = {
  id: string;
  label: string;
  description: string;
  rarity: 'common' | 'uncommon' | 'rare';
  category: 'weapon' | 'keyboard' | 'defense' | 'wild' | 'synergy';
  effect: (store: StateStore, bus: EventBus) => void;
  /** If defined, upgrade only appears in the pool when this returns true. */
  condition?: (store: StateStore) => boolean;
};

export type ChapterConfig = {
  /** Unique id used in leaderboard and URLs. */
  id: string;
  title: string;
  description: string;
  sections: SectionConfig[];
  upgrades: UpgradeEntry[];
  /** Raw HTML string mounted in #g-world. Self-contained — no external resources. */
  worldHtml: string;
  /** CSS string injected alongside worldHtml. */
  worldCss: string;
  /**
   * Called after worldHtml is mounted. Returns DegradableElement instances
   * built from live DOM nodes. Never call before mounting.
   */
  buildDegradableElements: () => DegradableElement[];
  audioTheme: string;
  onChapterStart?: () => Promise<void>;
  onChapterEnd?: (result: ChapterResult) => Promise<void>;
};
