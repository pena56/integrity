import { Enemy } from '../Enemy';
import type { EnemyStats } from '../Enemy';
import type { EventBus } from '../../core/EventBus';
import type { StateStore } from '../../core/StateStore';

/** Radius within which the Walker considers itself "arrived" at its target. */
const ARRIVAL_RADIUS_PX = 24;

/** How fast the leg swing animation cycles relative to distance traveled. */
const WALK_CYCLE_RATE = 0.06;

/** How fast the gear head rotates relative to distance traveled (radians/px). */
const GEAR_ROTATION_RATE = 0.04;

// Canvas drawing colors — warm orange machine palette
const C_BODY_DARK = '#9a3412';
const C_BODY_MID = '#c2410c';
const C_BODY_LIGHT = '#fb923c';
const C_GEAR_FACE = '#7c2d12';
const C_EYE = '#fde047';
const C_LEG = '#c2410c';

/**
 * Tier-1 enemy. Beelines toward its target element and melee-attacks it.
 * Visual: gear-headed stick figure with a rolling animation.
 */
export class WalkerBot extends Enemy {
  public static readonly STATS: EnemyStats = {
    hp: 1,
    speed: 1.3,
    xpValue: 10,
    tier: 1,
  };

  private _walkCycle = 0;
  private _gearAngle = 0;

  constructor(bus: EventBus, store: StateStore) {
    super(bus, store, WalkerBot.STATS);
  }

  /**
   * Beeline movement toward target. Escapes when within arrival radius.
   * Speed is constant — no obstacle awareness until Sprint 3+ pathfinding.
   */
  protected behavior(dt: number): void {
    const dx = this.target.x - this.position.x;
    const dy = this.target.y - this.position.y;
    const dist = Math.hypot(dx, dy);

    if (dist <= ARRIVAL_RADIUS_PX) {
      this.escape();
      return;
    }

    const pixelsThisFrame = (this.speed * dt) / 1000;
    const moved = Math.min(pixelsThisFrame, dist);
    const nx = dx / dist;
    const ny = dy / dist;

    this.position.x += nx * moved;
    this.position.y += ny * moved;

    this._walkCycle += moved * WALK_CYCLE_RATE;
    this._gearAngle += moved * GEAR_ROTATION_RATE;
  }

  /**
   * Draws a gear-headed stick figure centered at this.position.
   * All geometry is local to the entity; ctx is saved/restored.
   */
  public draw(ctx: CanvasRenderingContext2D): void {
    const { x, y } = this.position;
    ctx.save();
    ctx.translate(x, y);

    this._drawLegs(ctx);
    this._drawTorso(ctx);
    this._drawGearHead(ctx);

    ctx.restore();
  }

  /** Flash orange-white briefly — no state needed for a single-hp enemy. */
  protected onHit(): void {
    // Walker has 1 HP — it dies immediately on any hit, so no flash needed.
    // Multi-HP enemies should track a flash timer here.
  }

  private _drawLegs(ctx: CanvasRenderingContext2D): void {
    const swing = Math.sin(this._walkCycle) * 0.45;
    ctx.strokeStyle = C_LEG;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';

    // Left leg originates from hip center, swings forward/back
    ctx.save();
    ctx.translate(-4, 10);
    ctx.rotate(swing);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 14);
    ctx.stroke();
    ctx.restore();

    // Right leg — opposite phase for natural walking gait
    ctx.save();
    ctx.translate(4, 10);
    ctx.rotate(-swing);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 14);
    ctx.stroke();
    ctx.restore();
  }

  private _drawTorso(ctx: CanvasRenderingContext2D): void {
    // Torso bounding box: x ∈ [-7, 7], y ∈ [-8, 10]
    ctx.fillStyle = C_BODY_MID;
    ctx.beginPath();
    ctx.roundRect(-7, -8, 14, 18, 2);
    ctx.fill();

    // Highlight stripe
    ctx.fillStyle = C_BODY_LIGHT;
    ctx.fillRect(-4, -5, 8, 2);

    // Neck
    ctx.fillStyle = C_BODY_DARK;
    ctx.fillRect(-2, -13, 4, 6);
  }

  private _drawGearHead(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    ctx.translate(0, -22);
    ctx.rotate(this._gearAngle);

    // Gear teeth — 8 small rectangles spaced evenly around the face
    ctx.fillStyle = C_BODY_MID;
    const TEETH = 8;
    for (let i = 0; i < TEETH; i++) {
      ctx.save();
      ctx.rotate((Math.PI * 2 * i) / TEETH);
      ctx.fillRect(-2, -13, 4, 5);
      ctx.restore();
    }

    // Gear face (inner circle)
    ctx.fillStyle = C_GEAR_FACE;
    ctx.beginPath();
    ctx.arc(0, 0, 9, 0, Math.PI * 2);
    ctx.fill();

    // Inner ring detail
    ctx.strokeStyle = C_BODY_DARK;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.stroke();

    // LED eye — glows yellow
    ctx.fillStyle = C_EYE;
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
