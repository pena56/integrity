import { DeviceGuard } from './core/DeviceGuard';
import { EventBus } from './core/EventBus';
import { GameLoop } from './core/GameLoop';
import { SceneManager } from './core/SceneManager';
import { StateStore, createInitialState } from './core/StateStore';

/** Dev-only globals for poking at the engine from the browser console. */
type IntegrityDevGlobals = {
  bus: EventBus;
  store: StateStore;
  loop: GameLoop;
  scenes: SceneManager;
};

function boot(): void {
  const uiRoot = document.getElementById('g-ui-root');
  if (!uiRoot) {
    throw new Error('boot: #g-ui-root missing from index.html');
  }

  if (DeviceGuard.isUnsupported()) {
    DeviceGuard.renderBlockScreen(uiRoot);
    return;
  }

  const bus = new EventBus();
  const store = new StateStore(createInitialState());
  const loop = new GameLoop();
  const scenes = new SceneManager();

  // Systems register with `loop` here in Sprint 2+.

  loop.start();

  if (import.meta.env.DEV) {
    const globals: IntegrityDevGlobals = { bus, store, loop, scenes };
    (window as unknown as { __integrity: IntegrityDevGlobals }).__integrity = globals;
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
