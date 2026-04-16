import type { Vec2 } from '../types/Vec2';
import type { Enemy, Weapon, Projectile, DegradableElement, DamageStage } from '../types/entities';
import type { Upgrade, XPSource, IntegritySource } from '../types/progression';

/**
 * All typed events in the game. If you add one: define its full payload here — never `any`.
 * Naming: `noun:verb` lowercase.
 */
export type EventMap = {
  // Enemies
  'enemy:spawned': { enemy: Enemy };
  'enemy:hit': { enemy: Enemy; damage: number; position: Vec2 };
  'enemy:killed': { enemy: Enemy; position: Vec2 };
  'enemy:escaped': { enemy: Enemy };

  // Elements (DOM)
  'element:hit': { element: DegradableElement; damage: number };
  'element:stage': { element: DegradableElement; stage: DamageStage };
  'element:destroyed': { element: DegradableElement };
  'element:repair': { element: DegradableElement };

  // Weapons
  'weapon:fired': { weapon: Weapon; target: Vec2 };
  'weapon:hit': { weapon: Weapon; damage: number };
  'weapon:destroyed': { weapon: Weapon };
  'weapon:reload': { weapon: Weapon; word: string; perfect: boolean };

  // Player progression
  'player:xp': { amount: number; source: XPSource };
  'player:levelup': { level: number };
  'player:streak': { kills: number; multiplier: number };
  'player:upgrade': { upgrade: Upgrade };

  // Integrity
  'integrity:change': { delta: number; current: number; source: IntegritySource };
  'integrity:zero': Record<string, never>;

  // Input
  'input:wordtyped': { word: string; weaponId: string | null };
  'input:draglink': { fromWeaponId: string; toWeaponId: string };
  'input:click': { position: Vec2 };
  'input:mouseshake': { velocity: number };

  // Scene
  'scene:sectionstart': { sectionId: string };
  'scene:sectionclear': { sectionId: string; integrity: number };
  'scene:chapterend': { integrity: number };

  // Projectiles
  'projectile:fired': { projectile: Projectile };
  'projectile:hit': { projectile: Projectile; target: 'element' | 'weapon' | 'intercepted' };

  // Sabotage
  'sabotage:keyswap': { keyA: string; keyB: string };
  'sabotage:sticky': { key: string };
  'sabotage:cursordrag': { intensity: number };
  'sabotage:cursorsteal': Record<string, never>;
  'sabotage:cleared': { type: string };
};

/** Handler signature for a given event. */
export type EventHandler<K extends keyof EventMap> = (payload: EventMap[K]) => void;

/** Returned by `on()` — call it to unsubscribe. */
export type Unsubscribe = () => void;

/** Internal erased handler type — public API stays fully typed via generics. */
type AnyHandler = (payload: unknown) => void;

/**
 * Typed publish/subscribe bus. Central nervous system — every cross-system
 * interaction flows through here. Systems must unsubscribe in destroy().
 */
export class EventBus {
  // Internally erased because mapped-index writes hit TS variance limits. The
  // public `on`/`emit`/`once` methods preserve per-event type safety via generics.
  private readonly _handlers = new Map<keyof EventMap, Set<AnyHandler>>();

  /**
   * Subscribe to an event. Returns an unsubscribe function.
   * @param event - Event name from EventMap
   * @param handler - Callback invoked with the typed payload
   */
  public on<K extends keyof EventMap>(event: K, handler: EventHandler<K>): Unsubscribe {
    let set = this._handlers.get(event);
    if (!set) {
      set = new Set<AnyHandler>();
      this._handlers.set(event, set);
    }
    const erased = handler as AnyHandler;
    set.add(erased);
    return () => {
      set.delete(erased);
    };
  }

  /**
   * Subscribe for one invocation only; auto-unsubscribes after the first emit.
   */
  public once<K extends keyof EventMap>(event: K, handler: EventHandler<K>): Unsubscribe {
    const off = this.on(event, (payload) => {
      off();
      handler(payload);
    });
    return off;
  }

  /**
   * Emit an event synchronously. All current subscribers are invoked in
   * insertion order. Errors in one handler do not block later handlers.
   */
  public emit<K extends keyof EventMap>(event: K, payload: EventMap[K]): void {
    const set = this._handlers.get(event);
    if (!set || set.size === 0) return;
    // Snapshot so a handler mutating the set (e.g. unsubscribing) is safe.
    const snapshot = Array.from(set);
    for (const handler of snapshot) {
      try {
        handler(payload);
      } catch (err) {
        console.error(`[EventBus] handler for "${String(event)}" threw:`, err);
      }
    }
  }

  /**
   * Remove every handler for every event. Call on full engine teardown only.
   */
  public clear(): void {
    this._handlers.clear();
  }
}
