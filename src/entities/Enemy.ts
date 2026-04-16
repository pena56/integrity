import type { EventBus } from '../core/EventBus';
import type { StateStore } from '../core/StateStore';
import type { Vec2 } from '../types/Vec2';
import type { Enemy as EnemyInterface } from '../types/entities';

/** Multiplied by the tier-specific speed stat to get pixels per second. */
const BASE_SPEED_PX_S = 80;

/** Stats defined statically on each Enemy subclass. Speed is a base multiplier. */
export type EnemyStats = {
  hp: number;
  /** Multiplier of BASE_SPEED_PX_S (80 px/s). Walker = 1.3 → 104 px/s. */
  speed: number;
  xpValue: number;
  tier: 1 | 2 | 3;
};

let _nextId = 0;

/**
 * Abstract base for all enemy types. Concrete subclasses implement behavior(),
 * draw(), and onHit(). EnemySystem calls update() and draw() each frame.
 *
 * Convention: set position.x/position.y and target.x/target.y after
 * construction (EnemySystem does this before registering the enemy).
 */
export abstract class Enemy implements EnemyInterface {
  public readonly id: string;
  /** Mutable: write .x / .y to move. The readonly ref is the interface contract. */
  public readonly position: Vec2;
  public hp: number;
  public readonly maxHp: number;
  public readonly speed: number;
  public readonly xpValue: number;
  public readonly tier: 1 | 2 | 3;
  public alive = true;

  /** Where this enemy is walking toward. Set by EnemySystem before first update. */
  public target: Vec2 = { x: 0, y: 0 };

  protected readonly _bus: EventBus;
  protected readonly _store: StateStore;

  constructor(bus: EventBus, store: StateStore, stats: EnemyStats) {
    this.id = `enemy-${_nextId++}`;
    this.position = { x: 0, y: 0 };
    this.hp = stats.hp;
    this.maxHp = stats.hp;
    this.speed = stats.speed * BASE_SPEED_PX_S;
    this.xpValue = stats.xpValue;
    this.tier = stats.tier;
    this._bus = bus;
    this._store = store;
  }

  /**
   * Movement and combat logic. Called every frame by update(). Subclasses
   * should call escape() when reaching the target, never set alive directly.
   * @param dt - Delta time in milliseconds since last frame
   */
  protected abstract behavior(dt: number): void;

  /**
   * Draw this enemy onto the entity canvas. Must be fully self-contained —
   * save/restore ctx state around all drawing operations.
   * @param ctx - The entity canvas 2D context
   */
  public abstract draw(ctx: CanvasRenderingContext2D): void;

  /**
   * Called immediately after taking damage. Use for visual flash, sound cues
   * via bus.emit, or enemy-specific reactions. hp is already decremented.
   */
  protected abstract onHit(): void;

  /**
   * Apply damage from a weapon or projectile. Emits enemy:hit and, if the
   * enemy dies, emits enemy:killed and marks alive = false.
   * @param damage - Raw damage amount (before any modifiers)
   * @param hitPosition - World position of the impact, used for floaters
   */
  public applyDamage(damage: number, hitPosition: Vec2): void {
    if (!this.alive) return;
    this.hp = Math.max(0, this.hp - damage);
    this._bus.emit('enemy:hit', { enemy: this, damage, position: hitPosition });
    this.onHit();
    if (this.hp <= 0) {
      this._kill();
    }
  }

  /**
   * Drive one frame of this enemy. EnemySystem calls this before draw().
   * @param dt - Delta time in milliseconds
   */
  public update(dt: number): void {
    if (!this.alive) return;
    this.behavior(dt);
  }

  /** Called by behavior() when the enemy reaches its target element. */
  protected escape(): void {
    this.alive = false;
    this._bus.emit('enemy:escaped', { enemy: this });
  }

  private _kill(): void {
    this.alive = false;
    this._bus.emit('enemy:killed', { enemy: this, position: { ...this.position } });
  }
}
