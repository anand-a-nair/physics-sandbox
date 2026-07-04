---
name: verify
description: Verify physics-sandbox changes by driving the built app in headless Chrome and observing the HUD, canvas, and console.
---

# Verifying physics-sandbox

Browser WebGL app (Vite + Three.js). The surface is the rendered page: canvas, HUD stats line, and keyboard/button controls.

## Build & serve

```bash
npm run build                      # tsc + vite build → dist/
npm run preview -- --port 4173 &   # serves dist/ at http://localhost:4173
```

## Drive it

Playwright with the system Chrome channel (no browser download needed):

```bash
# in a scratch dir: npm init -y && npm install playwright
# launch: chromium.launch({ channel: 'chrome', headless: true })
```

Headless Chrome renders the WebGL scene fine (SwiftShader). Useful observation points:

- `.hud-stats` text — `"7 bodies · 120 fps · t = 5.0s"`. **`t` advancing is the proof the simulation loop runs**; `t` frozen after pressing `Space` proves pause; `t` near 0 after `KeyR` proves reset.
- `[data-action="pause"]` / `[data-action="reset"]` — HUD buttons; pause button label toggles Pause/Resume.
- `page.on('console')` and `page.on('pageerror')` — must both stay empty; Three.js failures (shader errors, context loss) land in console.
- Screenshot after ~3s — expect an orange emissive sun at center, 6 colored planets, starfield. All-black canvas = renderer broke.

## Worthwhile probes

- `Space` twice (pause/resume), `KeyR` mid-flight, rapid-fire `KeyR` (~10x) — reset rebuilds bodies with fresh ids; stale-mesh cleanup in `SceneRenderer.render` is the code under stress.
- Two screenshots ~2s apart should differ (planets moved) if you need visual motion evidence beyond the `t` counter.

## Gotchas

- The physics loop is real-time: elapsed sim time `t` tracks wall-clock seconds (at 1x), so waits in the driver script must be real waits.
- FPS shown can exceed 60 on high-refresh displays / headless (rAF uncapped) — not a bug.
