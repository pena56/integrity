/**
 * Every game system (Enemy, Weapon, XP, etc.) implements this contract.
 * GameLoop calls init() once, update(dt) every frame, destroy() on teardown.
 */
export interface GameSystem {
  /** Called once on engine boot, after EventBus and StateStore are ready. */
  init(): void;

  /** Called every frame.
   * @param dt - Delta time in milliseconds since the previous frame, clamped. */
  update(dt: number): void;

  /** Called on scene/chapter teardown. Remove all event listeners here. */
  destroy(): void;
}
