import { DeviceGuard } from './core/DeviceGuard';
import { EventBus } from './core/EventBus';
import { GameLoop } from './core/GameLoop';
import { SceneManager } from './core/SceneManager';
import { StateStore, createInitialState } from './core/StateStore';
import { CanvasRenderer } from './core/CanvasRenderer';
import { EnemySystem } from './systems/EnemySystem';
import { portfolioChapter } from './chapters/portfolio/index';

type IntegrityDevGlobals = {
  bus: EventBus;
  store: StateStore;
  loop: GameLoop;
  scenes: SceneManager;
  renderer: CanvasRenderer;
};

function mountChapter(chapter: typeof portfolioChapter): void {
  const world = document.getElementById('g-world');
  if (!world) throw new Error('boot: #g-world missing from index.html');

  world.innerHTML = chapter.worldHtml;

  // Inject chapter CSS into a scoped <style> tag so it can be removed on teardown
  const style = document.createElement('style');
  style.id = 'g-chapter-styles';
  style.textContent = chapter.worldCss;
  document.head.appendChild(style);
}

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
  const renderer = new CanvasRenderer();

  // Mount Chapter 1 world HTML + CSS into #g-world
  mountChapter(portfolioChapter);

  const enemySystem = new EnemySystem(bus, store, renderer);

  loop.register(enemySystem);

  // Transition to playing immediately — proper start screen added in Sprint 4+
  store.set('phase', 'playing');

  loop.start();

  if (import.meta.env.DEV) {
    const globals: IntegrityDevGlobals = { bus, store, loop, scenes, renderer };
    (window as unknown as { __integrity: IntegrityDevGlobals }).__integrity = globals;
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
