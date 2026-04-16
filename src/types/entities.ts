import type { Vec2 } from './Vec2';

// Sprint 1 stubs promoted to full runtime shapes in Sprint 2.
// Concrete classes in src/entities/ implement these interfaces.

/** One of four visual damage stages applied to a DegradableElement. */
export type DamageStage = {
  classes: string[];
  styles: Partial<CSSStyleDeclaration>;
  showTagMarkup: boolean;
  transform?: string;
};

/** A DOM node that the game can damage in discrete stages. */
export interface DegradableElement {
  readonly el: HTMLElement;
  readonly currentStage: 0 | 1 | 2 | 3;
}

/** A runtime enemy on the board. Concrete subclass: src/entities/Enemy.ts */
export interface Enemy {
  readonly id: string;
  /** Mutable Vec2 — move by writing position.x / position.y directly. */
  readonly position: Vec2;
  hp: number;
  readonly maxHp: number;
  /** Actual pixels per second (base speed × tier multiplier). */
  readonly speed: number;
  readonly xpValue: number;
  readonly tier: 1 | 2 | 3;
  /** False once the enemy is killed or escapes. EnemySystem removes it next frame. */
  alive: boolean;
}

/** A deployed weapon (tower). */
export interface Weapon {
  readonly id: string;
  readonly position: Vec2;
}

/** An in-flight projectile (pooled). */
export interface Projectile {
  readonly id: string;
  readonly position: Vec2;
}
