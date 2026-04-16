import type { GameSystem } from './GameSystem';

/** dt values above this are clamped — prevents physics jumps after a tab blur. */
const MAX_DT_MS = 100;

/**
 * Fixed-order, requestAnimationFrame-driven loop. Systems are updated in the
 * order they were registered. Update order matters — see docs/ARCHITECTURE.md.
 */
export class GameLoop {
  private readonly _systems: GameSystem[] = [];
  private _running = false;
  private _initialized = false;
  private _lastFrame = 0;
  private _rafId = 0;
  private _frameCount = 0;

  /** Add a system to the loop. Order of registration = order of update. Must
   * be called before start(). */
  public register(system: GameSystem): void {
    if (this._initialized) {
      throw new Error('Cannot register a system after GameLoop.start()');
    }
    this._systems.push(system);
  }

  /** Begin the loop. Calls init() on all systems, then kicks off the rAF tick. */
  public start(): void {
    if (this._running) return;
    if (!this._initialized) {
      for (const s of this._systems) s.init();
      this._initialized = true;
    }
    this._running = true;
    this._lastFrame = performance.now();
    this._rafId = requestAnimationFrame(this._tick);
  }

  /** Pause the loop. Systems keep their state; resume with start(). */
  public stop(): void {
    if (!this._running) return;
    this._running = false;
    cancelAnimationFrame(this._rafId);
  }

  /** Permanent teardown — calls destroy() on every system. */
  public destroy(): void {
    this.stop();
    for (const s of this._systems) s.destroy();
    this._systems.length = 0;
    this._initialized = false;
  }

  /** Total frames ticked since boot. Useful for diagnostics. */
  public get frameCount(): number {
    return this._frameCount;
  }

  private readonly _tick = (now: number): void => {
    if (!this._running) return;
    // Clamp dt to keep the sim stable after tab blur or breakpoints.
    const rawDt = now - this._lastFrame;
    const dt = rawDt > MAX_DT_MS ? MAX_DT_MS : rawDt;
    this._lastFrame = now;
    this._frameCount += 1;
    for (const s of this._systems) {
      s.update(dt);
    }
    this._rafId = requestAnimationFrame(this._tick);
  };
}
