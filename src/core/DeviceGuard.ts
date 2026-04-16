/** Devices narrower than this (CSS px) are treated as mobile. */
const MIN_SUPPORTED_WIDTH = 900;

/**
 * Detects unsupported devices (touch + small screen) and renders a block screen.
 *
 * The game does not support mobile — see CLAUDE.md. Sprint 6 will replace the
 * block screen with a portfolio-only read-only view of Chapter 1.
 */
export class DeviceGuard {
  /**
   * True when the current device cannot play the game (coarse pointer AND
   * small viewport). Both must be true; a coarse-pointer tablet in landscape
   * on a big screen is still allowed.
   */
  public static isUnsupported(): boolean {
    if (typeof window === 'undefined') return false;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const small = window.innerWidth < MIN_SUPPORTED_WIDTH;
    return coarse && small;
  }

  /** Render the "desktop required" message into the given root element. */
  public static renderBlockScreen(root: HTMLElement): void {
    root.replaceChildren();
    const wrap = document.createElement('div');
    wrap.className = 'g-device-block';

    const h1 = document.createElement('h1');
    h1.textContent = 'Desktop required';

    const p = document.createElement('p');
    p.textContent =
      'INTEGRITY is a keyboard + mouse game. Please visit from a laptop or desktop.';

    wrap.append(h1, p);
    root.append(wrap);
  }
}
