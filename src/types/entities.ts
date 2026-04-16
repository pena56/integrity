import type { Vec2 } from './Vec2';

// Sprint 1 stubs. These describe the minimum shape the core engine needs to know.
// Concrete classes live in src/entities/ and are introduced in Sprint 2+.
// When a concrete class is introduced, it must satisfy (or extend) the stub below.

/** A runtime enemy on the board. */
export interface Enemy {
  readonly id: string;
  readonly position: Vec2;
  readonly hp: number;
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
