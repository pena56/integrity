# INTEGRITY — Roadmap

## Jam submission: April 26, 2026

### Sprint 1 (Days 1–2): Core engine
- [ ] EventBus with typed EventMap
- [ ] StateStore with reactive updates
- [ ] GameLoop (rAF, delta time, system registry)
- [ ] SceneManager skeleton
- [ ] DeviceGuard (mobile detection)
- [ ] Vite config + TypeScript strict setup
- [ ] ESLint + Prettier config

### Sprint 2 (Days 3–4): First enemy on screen
- [ ] Canvas renderer (2-layer setup)
- [ ] Enemy base class
- [ ] Walker enemy (canvas draw + behavior)
- [ ] EnemySystem (spawning, pooling, update loop)
- [ ] Chapter 1 section 1 (Hero) HTML/CSS skeleton

### Sprint 3 (Days 5–6): Degradation + first weapon
- [ ] DegradableElement class
- [ ] DegradationSystem (4 stages, DOM manipulation)
- [ ] Integrity system (StateStore integration)
- [ ] Weapon base class
- [ ] Firewall Tower (draw + type-to-reload)
- [ ] WeaponSystem (placement, auto-fire)

### Sprint 4 (Days 7–8): Input + progression
- [ ] InputSystem (keyboard intercept, typing, mouse)
- [ ] XPSystem (XP, leveling, streak)
- [ ] NumberSystem (floating numbers, screen shake)
- [ ] Level-up overlay + upgrade card UI
- [ ] 3 upgrade entries in pool

### Sprint 5 (Days 9–10): Full content
- [ ] All 5 enemies (Glitcher, Wrench Bot, Splitter, Bomber, Cursor Thief)
- [ ] Projectile system
- [ ] All 4 weapons (CSS Injector, Linter, Compiler Cannon, Debugger)
- [ ] All 5 sections (Hero through Contact)
- [ ] Keyboard sabotage (key swap, sticky key)
- [ ] The Compiler boss (3 phases)
- [ ] Keyboard widget UI

### Sprint 6 (Days 11–12): Polish + ship
- [ ] Web Audio API SFX (procedural — no files)
- [ ] Leaderboard (Convex — schema, submitScore mutation, getTopScores query, real-time win screen)
- [ ] Win/lose screens with score display
- [ ] Mobile gate (DeviceGuard)
- [ ] itch.io page setup
- [ ] Playtesting + difficulty tuning
- [ ] Git tag: v0.1.0-jam

---

## Post-jam

### v0.2.0 — Engine hardening
- Unit tests for all systems
- Performance profiling (target: 60fps with 30 enemies)
- Enemy visual refinement (move toward machine-silhouette style)
- Audio improvements

### v0.3.0 — Chapter 2
- Define Chapter 2 world (Social Network clone)
- New enemy types for Chapter 2
- Cross-chapter leaderboard

### v1.0.0 — Public launch
- Chapter select screen
- Community chapter documentation published
- Open source (GitHub) with contribution guidelines

---

## Known design debt (address post-jam)

- Enemy pathfinding is simple beeline — no obstacle awareness
- Upgrade pool is small (expand post-jam)
- No save/resume (single-session runs only)
- Boss phases are hand-coded — should be data-driven
- Audio is procedural placeholder — real SFX/music eventually
