/**
 * Manages the two canvas layers (effects + entities) and their 2D contexts.
 * Not a GameSystem — passed to systems that need to draw so they can access
 * the appropriate context. Only one instance should exist per game session.
 */
export class CanvasRenderer {
  public readonly entityCtx: CanvasRenderingContext2D;
  public readonly effectsCtx: CanvasRenderingContext2D;

  private readonly _entityCanvas: HTMLCanvasElement;
  private readonly _effectsCanvas: HTMLCanvasElement;

  constructor() {
    const entity = document.getElementById('g-canvas-entities');
    const effects = document.getElementById('g-canvas-effects');

    if (!(entity instanceof HTMLCanvasElement)) {
      throw new Error('CanvasRenderer: #g-canvas-entities not found in DOM');
    }
    if (!(effects instanceof HTMLCanvasElement)) {
      throw new Error('CanvasRenderer: #g-canvas-effects not found in DOM');
    }

    this._entityCanvas = entity;
    this._effectsCanvas = effects;

    const entityCtx = entity.getContext('2d');
    const effectsCtx = effects.getContext('2d');

    if (!entityCtx || !effectsCtx) {
      throw new Error('CanvasRenderer: failed to acquire 2D rendering context');
    }

    this.entityCtx = entityCtx;
    this.effectsCtx = effectsCtx;

    this._resize();
    window.addEventListener('resize', this._onResize);
  }

  /**
   * Clear both canvas layers. Call once per frame before any system draws.
   */
  public clearFrame(): void {
    const { width, height } = this._entityCanvas;
    this.entityCtx.clearRect(0, 0, width, height);
    this.effectsCtx.clearRect(0, 0, width, height);
  }

  /** Width of the canvas in physical pixels. */
  public get width(): number {
    return this._entityCanvas.width;
  }

  /** Height of the canvas in physical pixels. */
  public get height(): number {
    return this._entityCanvas.height;
  }

  /** Remove the resize listener. Call on full engine teardown. */
  public destroy(): void {
    window.removeEventListener('resize', this._onResize);
  }

  private readonly _onResize = (): void => {
    this._resize();
  };

  private _resize(): void {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this._entityCanvas.width = w;
    this._entityCanvas.height = h;
    this._effectsCanvas.width = w;
    this._effectsCanvas.height = h;
  }
}
