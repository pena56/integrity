import type { GameSystem } from '../core/GameSystem';
import type { EventBus } from '../core/EventBus';
import type { StateStore } from '../core/StateStore';
import type { CanvasRenderer } from '../core/CanvasRenderer';
import type { Vec2 } from '../types/Vec2';
import { WalkerBot } from '../entities/enemies/WalkerBot';
import type { Enemy } from '../entities/Enemy';

/** Pixels per second — Walker's STATS.speed (1.3) multiplies this. */
const SPAWN_INTERVAL_MS = 3000;
const MAX_ACTIVE_ENEMIES = 8;

/** Padding from the viewport edge where enemies spawn. */
const SPAWN_EDGE_INSET = 10;

/**
 * Spawns, updates, draws, and reaps all active enemies each frame.
 *
 * DESIGN: In Sprint 2 the canvas clear lives here because EnemySystem is the
 * only drawing system. Extract to a RenderClearSystem when more drawing
 * systems are added in Sprint 3.
 */
export class EnemySystem implements GameSystem {
  private readonly _enemies: Enemy[] = [];
  private _spawnTimer = 0;
  private _unsubs: (() => void)[] = [];

  constructor(
    private readonly _bus: EventBus,
    private readonly _store: StateStore,
    private readonly _renderer: CanvasRenderer,
    /**
     * Returns the target Vec2 that newly spawned enemies walk toward.
     * Defaults to viewport center. Sprint 3 will point this at live
     * DegradableElement positions.
     */
    private readonly _getTarget: () => Vec2 = () => ({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    }),
  ) {}

  /** Subscribe to events — nothing yet in Sprint 2; hooks added in Sprint 3+. */
  public init(): void {
    // enemy:hit is emitted by Enemy.applyDamage(); WeaponSystem calls that in Sprint 3.
    // Integrity/XP reactions listen on enemy:killed and enemy:escaped (Sprint 3+).
  }

  /**
   * Each frame:
   * 1. Clear entity canvas
   * 2. Advance spawn timer, spawn if due
   * 3. Update + draw all enemies
   * 4. Reap dead / escaped enemies and sync store
   */
  public update(dt: number): void {
    if (this._store.get('phase') !== 'playing') return;

    this._renderer.clearFrame();
    this._tickSpawner(dt);
    this._updateAndDraw(dt);
    this._reap();
  }

  public destroy(): void {
    for (const off of this._unsubs) off();
    this._unsubs = [];
    this._enemies.length = 0;
  }

  private _tickSpawner(dt: number): void {
    if (this._enemies.length >= MAX_ACTIVE_ENEMIES) return;

    this._spawnTimer += dt;
    if (this._spawnTimer < SPAWN_INTERVAL_MS) return;
    this._spawnTimer = 0;

    this._spawnWalker();
  }

  private _spawnWalker(): void {
    const enemy = new WalkerBot(this._bus, this._store);

    const { x, y } = this._pickSpawnEdge();
    enemy.position.x = x;
    enemy.position.y = y;
    enemy.target = this._getTarget();

    this._enemies.push(enemy);
    this._store.get('enemies').push(enemy);
    this._store.notify('enemies');

    this._bus.emit('enemy:spawned', { enemy });
  }

  private _updateAndDraw(dt: number): void {
    const ctx = this._renderer.entityCtx;
    for (const enemy of this._enemies) {
      enemy.update(dt);
      enemy.draw(ctx);
    }
  }

  private _reap(): void {
    let changed = false;
    for (let i = this._enemies.length - 1; i >= 0; i--) {
      const enemy = this._enemies[i];
      if (enemy !== undefined && !enemy.alive) {
        this._enemies.splice(i, 1);
        changed = true;
      }
    }
    if (changed) {
      // Sync canonical store list — remove entries that are no longer alive
      const storeList = this._store.get('enemies');
      for (let i = storeList.length - 1; i >= 0; i--) {
        const e = storeList[i];
        if (e !== undefined && !e.alive) {
          storeList.splice(i, 1);
        }
      }
      this._store.notify('enemies');
    }
  }

  private _pickSpawnEdge(): Vec2 {
    const w = window.innerWidth;
    const h = window.innerHeight;
    // Pick one of four edges at random
    const edge = Math.floor(Math.random() * 4) as 0 | 1 | 2 | 3;
    switch (edge) {
      case 0: return { x: Math.random() * w,               y: -SPAWN_EDGE_INSET };
      case 1: return { x: Math.random() * w,               y: h + SPAWN_EDGE_INSET };
      case 2: return { x: -SPAWN_EDGE_INSET,               y: Math.random() * h };
      case 3: return { x: w + SPAWN_EDGE_INSET,            y: Math.random() * h };
    }
  }
}
