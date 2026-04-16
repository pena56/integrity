import type { Enemy, Weapon, Projectile } from '../types/entities';
import type { Upgrade, Phase } from '../types/progression';

/**
 * Single source of truth for the run. Fully serializable *except* the runtime
 * collections (enemies, projectiles, weapons) — those are excluded from save/load.
 */
export type GameState = {
  // Run state
  phase: Phase;
  integrity: number;
  chapter: string;
  sectionIndex: number;

  // Player progression
  playerLevel: number;
  playerXP: number;
  playerXPToNext: number;
  kills: number;
  streakCount: number;
  streakMultiplier: number;
  upgrades: Upgrade[];

  // Runtime (not persisted)
  enemies: Enemy[];
  projectiles: Projectile[];

  weapons: Map<string, Weapon>;
  weaponLinks: [string, string][];

  // Sabotage
  keySwaps: Map<string, string>;
  stickyKeys: Set<string>;
  cursorStolenBy: string | null;
};

/** Subscriber signature: receives the new value and the previous value. */
export type StateListener<K extends keyof GameState> = (
  value: GameState[K],
  prev: GameState[K],
) => void;

/** Returned by subscribe() — call it to stop receiving updates. */
export type Unsubscribe = () => void;

/** Internal erased listener — public subscribe() preserves per-field typing. */
type AnyListener = (value: unknown, prev: unknown) => void;

/**
 * Reactive store. Mutation must go through set() or notify(); direct field
 * writes bypass reactivity. For Map/Set values that are mutated in place,
 * call notify(key) to fan the change out to subscribers.
 */
export class StateStore {
  private readonly _state: GameState;
  private readonly _listeners = new Map<keyof GameState, Set<AnyListener>>();

  private _batching = false;
  private readonly _batchSnapshot: Partial<GameState> = {};

  constructor(initial: GameState) {
    this._state = initial;
  }

  /** Read the current value of a field. Never mutate the return value of an
   * object/collection field directly — use set() or notify(). */
  public get<K extends keyof GameState>(key: K): GameState[K] {
    return this._state[key];
  }

  /** Write a field and notify subscribers if the value changed (by Object.is). */
  public set<K extends keyof GameState>(key: K, value: GameState[K]): void {
    const prev = this._state[key];
    if (Object.is(prev, value)) return;
    if (this._batching && !(key in this._batchSnapshot)) {
      this._batchSnapshot[key] = prev;
    }
    this._state[key] = value;
    if (!this._batching) {
      this._dispatch(key, value, prev);
    }
  }

  /** Force-notify subscribers of a field without changing its reference.
   * Use this when mutating Map/Set values in place. */
  public notify<K extends keyof GameState>(key: K): void {
    const value = this._state[key];
    this._dispatch(key, value, value);
  }

  /** Subscribe to changes of a single field. Returns an unsubscribe function. */
  public subscribe<K extends keyof GameState>(
    key: K,
    listener: StateListener<K>,
  ): Unsubscribe {
    let set = this._listeners.get(key);
    if (!set) {
      set = new Set<AnyListener>();
      this._listeners.set(key, set);
    }
    const erased = listener as AnyListener;
    set.add(erased);
    return () => {
      set.delete(erased);
    };
  }

  /** Run a mutation function; dispatch notifications once at the end. Nested
   * batches are flattened (inner batches do nothing — outer commits). */
  public batch(fn: () => void): void {
    if (this._batching) {
      fn();
      return;
    }
    this._batching = true;
    try {
      fn();
    } finally {
      this._batching = false;
      this._flushBatch();
    }
  }

  private _flushBatch(): void {
    for (const key of Object.keys(this._batchSnapshot) as (keyof GameState)[]) {
      this._dispatchKey(key);
      delete this._batchSnapshot[key];
    }
  }

  /** Indirection so we can call dispatch with just a key at flush time. */
  private _dispatchKey<K extends keyof GameState>(key: K): void {
    const prev = this._batchSnapshot[key] as GameState[K];
    this._dispatch(key, this._state[key], prev);
  }

  private _dispatch<K extends keyof GameState>(
    key: K,
    value: GameState[K],
    prev: GameState[K],
  ): void {
    const set = this._listeners.get(key);
    if (!set || set.size === 0) return;
    const snapshot = Array.from(set);
    for (const listener of snapshot) {
      try {
        listener(value, prev);
      } catch (err) {
        console.error(`[StateStore] listener for "${String(key)}" threw:`, err);
      }
    }
  }
}

/**
 * Fresh GameState for a new run. Systems can read this at init time and
 * subscribe to changes; main.ts constructs it once.
 */
export function createInitialState(): GameState {
  return {
    phase: 'start',
    integrity: 100,
    chapter: 'portfolio',
    sectionIndex: 0,

    playerLevel: 1,
    playerXP: 0,
    playerXPToNext: 100,
    kills: 0,
    streakCount: 0,
    streakMultiplier: 1,
    upgrades: [],

    enemies: [],
    projectiles: [],

    weapons: new Map(),
    weaponLinks: [],

    keySwaps: new Map(),
    stickyKeys: new Set(),
    cursorStolenBy: null,
  };
}
