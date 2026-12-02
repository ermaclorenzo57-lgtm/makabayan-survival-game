# Development progress — Makabayan Survival

## v0.1 — Woodland foundation (2026-12-02)
Status: source implemented and committed to main; browser/device acceptance testing pending.

- Three.js r170, plain JavaScript ES modules and static HTML. CDN dependency pinned; requires internet and WebGL 2.
- Deterministic seed 9327, 160 x 160 world units, 1-unit terrain mesh spacing.
- Procedural heightfield, blended grass/soil colors, fine grain, woodland trails, home clearing and pond.
- Instanced trunks, branches, canopy, shrubs, grass and rocks; directional shadows, atmospheric fog and ambient lighting.
- Placeholder explorer, camera-relative WASD/arrow movement, touch directional pad, follow camera, zoom, basic tree/rock/water/boundary collision, live minimap and quality toggle.
- No external art assets, backend, inventory, building system, animated character or multiplayer yet.
- Verification: fetched committed world.js and parsed its JS body successfully (module import omitted). Actual browser rendering, mobile performance and Cloudflare deployment have not been verified.
- Known limitations: stylized procedural geometry rather than photorealistic vegetation; approximate height/collision, static water, possible visible map edges when zoomed out; no persistent player state.

## Deploy
Cloudflare Pages > import existing Git repository > makabayan-survival-game.
Production branch main; framework None; build command exit 0; output directory public; root directory repository root; no environment variables.
Cloudflare Pages deploys the static files, and the browser loads Three.js from the pinned CDN.

## Acceptance checks
1. Load deployed URL on desktop with WebGL 2, confirm no console errors.
2. Walk around clearing, paths and pond; verify blocking around trees, large rocks and water.
3. Test zoom, map marker, movement and camera following.
4. Test Android touch controls and low quality mode; record device and frame rate.
5. Inspect terrain edges, lighting and vegetation appearance.

## Next checkpoint
v0.2: improve terrain material realism, shoreline, vegetation variety, occlusion and performance; modularize terrain generation and asset placement; replace placeholder with original animated explorer after environment validation. Then add gathering, inventory, base construction, persistence and zone travel in separate checkpoints.
