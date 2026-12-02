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

## v0.1.1 — Home base resizing (2026-12-02)
Status: implemented on main; browser acceptance pending.

- Playable base map is exactly 36 x 36 world units (1,296 potential one-unit tile positions before terrain and obstacles). Origin centered, ground bounds -18 to +18 on both axes; movement reserves 0.28 units for player radius.
- Central 20 x 20 flat, obstacle-free construction reserve; future construction grid not yet implemented.
- Pond, paths, vegetation density, camera zoom, shadow coverage, spawn point and minimap adapted to the smaller map.
- Separate decorative terrain outside the 36 x 36 boundary prevents a floating appearance; it is not playable and does not increase base size.
- Terrain mesh resolution is now 0.5 units. Syntax and numeric terrain checks passed: 36-unit width, 1-unit tile convention, center and four construction corners at 0.12 elevation, pond below waterline. Live browser and mobile checks still pending.
- Cloudflare deployment settings remain unchanged. Test the resized base and boundary before continuing.

## v0.1.2 — Natural resource distribution (2026-12-02)
Status: committed on main; browser acceptance pending.

- The 36 x 36 playable map is unchanged. Removed the previous 20 x 20 empty construction reserve; trees, stones, bushes and grass may now appear throughout the base, including the interior.
- Seeded jittered spatial sampling spreads trees across the map with varied spacing and size, while avoiding the pond, paths, spawn and other trunks.
- Small 2.5-unit radius spawn clearing, plus an additional 1-unit tree buffer. Terrain remains gently sloped to support future construction.
- Verified deterministic seed 9327: 34 trees, including 13 inside the former central 20 x 20 reserve; quadrant counts 8, 9, 9, 8; nearest trunk 4.74 units from spawn. JavaScript syntax check passed.
- Resource harvesting, removable trees and construction are future features. Live browser rendering, collision playtesting and FPS remain unverified.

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
