/**
 * A Scene is a self-contained slice of the game — the start screen, a chapter
 * section, the game-over screen, etc. SceneManager keeps one active at a time.
 *
 * Sprint 1 only needs the skeleton. Sprint 2+ will plug in Chapter sections as
 * scenes and introduce transition effects.
 */
export interface Scene {
  readonly id: string;

  /** Called when the scene becomes active. Set up DOM, subscribe to events. */
  enter(): void;

  /** Called when leaving the scene. Tear down DOM, unsubscribe. */
  exit(): void;
}

export class SceneManager {
  private readonly _scenes = new Map<string, Scene>();
  private _current: Scene | null = null;

  /** Register a scene under its id. Calling with the same id replaces. */
  public register(scene: Scene): void {
    this._scenes.set(scene.id, scene);
  }

  /** Switch to the scene with the given id. No-op if already active. */
  public goto(id: string): void {
    const next = this._scenes.get(id);
    if (!next) {
      throw new Error(`SceneManager: no scene registered with id "${id}"`);
    }
    if (this._current?.id === id) return;
    this._current?.exit();
    this._current = next;
    next.enter();
  }

  /** The currently active scene, or null if none has been entered. */
  public get current(): Scene | null {
    return this._current;
  }

  /** Force exit of the current scene without entering another. */
  public clear(): void {
    this._current?.exit();
    this._current = null;
  }
}
