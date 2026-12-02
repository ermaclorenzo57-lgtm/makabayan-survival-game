# Development progress — Makabayan Survival

## Current checkpoint — READ THIS FIRST (2026-12-02)

- Project: Makabayan Survival, original Philippine-inspired semi-realistic dark fantasy survival RPG; isometric, zone-based gameplay inspired by Last Day on Earth and Frostborn, not a copy of their assets.
- Repository: https://github.com/ermaclorenzo57-lgtm/makabayan-survival-game (production branch: main).
- Official live game URL (provided by the owner): https://makabayan-survival-game.pages.dev/
- Latest gameplay version: v0.1.28 — Bulk Storage and Timed Crafting. Previous verified character asset commit: 6b5ea72633bd863eeafd54e2032ffa6f163c5613.
- Source: public/index.html (HTML, HUD, touch controls, pinned Three.js import map); public/world.js (terrain, resources, rendering, movement, collision, minimap); public/tree-models.js (seeded procedural tree geometry data); public/bush-models.js (seeded branch, leaf and berry geometry data); public/inventory.js (16-slot state and backpack HUD); public/quick-slots.js (quick-slot references); public/grass-models.js (seeded blade geometry); public/gathering.js (proximity, harvesting, auto pathfinding); public/day-night.js (session clock and lighting curves); public/crafting.js (crafting UI), public/crafting-rules.js (recipe and durability balance); public/farming.js (tile state and water actions); public/building.js (grid structure state and validation); public/item-icons.js and public/assets/items/*.svg (original item illustrations, display names and lore). Static Cloudflare Pages hosting; no backend or build dependencies yet. Player GLB committed at public/assets/character_medieval_arms_down.glb; placeholder fallback on load failure.
- Current design baseline: 36 x 36 one-unit tiles; 18 scattered trees (six per size tier, five branching variants including four leafless deadwood trees; distinct height/trunk/branch profiles; no spherical canopies), eight scattered berry bushes (four individual-leaf variants, harvestable once for three berries each), 32 ordinary shrubs (three individual-leaf variants), small spawn clearing, pond, paths, 13 mineable boulders (four angular rock variants, three size tiers), up to 12 loose rocks and 10 fallen logs (independent seeded placements), three dark tapered grass tuft variants, dark moss/soil, nonblocking ground litter, animated textured charcoal-gray exterior mist and marked exit boundary. Player scale 0.64, radius 0.19, speed 4.3, default orthographic half-height 10.5. Do not revert to earlier map sizes or tree densities from the historical notes.
- Prioritize open buildable-looking space, natural variation, tile-relative proportions, resource readability and mobile browser performance.
- Completed features are prototype-level. A 16-slot backpack with a large modal, drag/drop movement and stack merging, Sort with reference remapping, slot selection/item details and basic in-memory state is implemented; the HUD icon has no capacity counter; berry, wood and Rock gathering with atomic 20-item stacks; loose rocks/logs give 1, small/medium/large trees and boulders give 3/4/5 with matching hits, starter Hatchet/Pickaxe (stone heads, wooden handles), illustrated backpack/inspection/held-item HUD with unarmed fist icon and three assignable quick pockets with actual hand/pocket exchange, original dark-fantasy lore for all eight items, auto gathering, a continuous day/night lighting cycle, four tool recipes and a wooden chest recipe with short persistent crafting timers, individual durability, soil tilling and watering, a roofless starter ruin and level-one grid construction with automatic zoom-out, free camera panning and green auto-selected placement are implemented; demolition and independent wooden chest storage with sorting and bulk transfers, local same-browser autosave and temporary test controls are implemented; animated character, multiplayer, cloud synchronization and zone travel are not implemented.
- Validation: code syntax, deterministic tree/bush generation and exact resource-coordinate preservation checks passed. Four angular stone geometries also passed finite/nondegenerate triangle checks. Owner screenshot confirms v0.1.8 rendered in their browser, but showed a nearly black exterior rather than visible fog. Owner screenshots of v0.1.19 at 19:37 and 20:57 show extreme dusk/night visibility loss. v0.1.21 replaces exponential depth fog with distant linear fog, strengthens night lighting and unifies Rock; live visual confirmation pending.

## Mandatory handoff workflow for future development sessions

1. Read this file and the current relevant source files from GitHub before modifying anything. Treat the latest source and checkpoint as authoritative; historical versions below are not current requirements.
2. Resume from the latest successful commit. Do not recreate the repository, overwrite completed work unnecessarily, or invent progress.
3. Follow the owner's newest instructions while preserving unrelated features and the current design baseline. Research both LDOE and Frostborn for player-facing design changes as required in AGENTS.md; document sources and decisions. Use original art/code and retain Cloudflare Pages compatibility.
4. Commit changes incrementally. After each completed session, update this current checkpoint and append a version entry with date, changes, tests actually performed, limitations, changed files and next action. Record partial work and blockers too.
5. Verify commits and report their status. If browser/device testing is unavailable, clearly say so; do not claim a deployment or gameplay test succeeded without evidence.
6. Next priority: verify the uploaded arms-down character in the deployed browser, inspect the terrain visually on desktop/mobile; refine readability and appearance from the owner's feedback, then verify all gathering, navigation and HUD behavior on desktop/mobile; add persistence and additional recipes unless the owner requests a different feature.

To resume in a new chat: "Continue Makabayan Survival from the latest GitHub DEVELOPMENT_PROGRESS.md checkpoint. Read AGENTS.md and the current source first. Use the live Cloudflare URL for testing when available. Commit changes and update progress notes before finishing."

---
## Historical development log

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

## v0.1.3 — Spacious survival base and scale balance (2026-12-02)
Status: committed on main; live browser acceptance pending.

- Research: community Frostborn Camp and LDOE Home wiki pages describe 18 x 18 construction areas; LDOE Home also lists 20 starting pine trees. Gameplay screenshots were used as qualitative visual references only, not exact measurements.
- Retain 36 x 36 one-unit tiles, 1,296 nominal tile positions. Scale the placeholder character to 64% of its former dimensions (approx. 1.13 units tall instead of 1.76); reduce collision radius to 0.19 and movement speed to 4.3 units/sec.
- Reduce tree count from 34 to 18, height to 2.8–4.6 units, narrow crowns and trunks, increase minimum spacing to 4.3 units. Reduce rock/shrub and grass placement attempts and sizes. No large empty central reserve.
- Widen the default orthographic view from 9 to 10.5 half-height and allow zoom up to 17.
- Numeric checks: exactly 18 trees, six in the former central 20 x 20 area, quadrant counts 5/5/4/4, minimum actual trunk spacing 4.70 units, nearest trunk 4.74 units from spawn. JS syntax passed. No rendered browser screenshot or FPS testing yet.
- This is an original provisional scale standard, not a claim to match another game's physical world units. Future character, furniture and floor assets should follow the same tile-relative dimensions; construction grid is not implemented.

## v0.1.4 — Berry bushes (2026-12-02)
Status: committed on main; browser acceptance pending.

- Added 8 low, scattered berry bush nodes with layered green foliage, woody stems and 15 visible red berries each. Dedicated seeded placement preserves existing 18 trees, rocks and grass positions.
- Two bushes per map quadrant, avoiding paths, pond, spawn and existing resource meshes. Minimum measured berry bush separation: 4.01 units.
- Instanced meshes limit additional rendering overhead; small red minimap markers identify bushes.
- Each node has a stable ID, berry_bush type, ripe state and provisional yield of 3. These are data only: harvesting, inventory and regrowth are not implemented. Bushes are walk-through for now.
- Syntax and numeric placement tests passed: 8 bushes, 120 decorative fruit meshes, all on dry land, 2 per quadrant, existing tree count 18. Live browser rendering and FPS remain unverified.
- Cloudflare settings unchanged.

## v0.1.5 — Vegetation visual variants (2026-12-02)
Status: committed on main; browser acceptance pending.

- Four tree silhouettes: rounded, tall, asymmetric and layered. Varied muted green canopies and charcoal-brown bark, with restrained differences in branch placement, shape and height.
- Four berry bush silhouettes: compact, spreading, upright and irregular. Varied green foliage, red-to-dark-burgundy fruit palettes and 96 additional small leaf-cluster instances.
- Same 36 x 36 base, 18 trees and 8 berry bushes; original resource coordinates and seeded placement retained. No new blocking objects; tree collision radii are unchanged. No resource harvesting yet.
- Numeric checks: tree variant counts 5/5/4/4, berry variants 2 each, 120 fruit instances retained, all tested transforms finite, syntax parsed successfully. Live rendering, lighting readability and FPS still pending.
- Interpreted request for "kinda black" as dark charcoal bark and subdued foliage rather than pure black silhouettes. Cloudflare settings unchanged.

## v0.1.6 — Dark fantasy terrain (2026-12-02)
Status: committed on main; live browser acceptance pending.

- Muted moss greens, damp brown soil, dead grass patches and softer irregular paths; periodic procedural microtexture shared by diffuse and bump maps.
- Cooler ambient light, subdued warm sunlight, denser gray-green distance fog and dark pond water. Kept exposure moderate for resource readability.
- Added nonblocking instanced gravel and fallen leaf litter using an independent random seed. Terrain height, resource placement, player scale, existing 18 trees and 8 berry bushes unchanged.
- JavaScript syntax parsed successfully; actual browser appearance, contrast, FPS and mobile acceptance remain untested.
- Cloudflare configuration unchanged.

## v0.1.7 — Twisted Dark Fantasy Trees (2026-12-02)
Status: committed on main; live browser acceptance pending.

- Replaced all spherical tree crowns and simplified trunk geometry with original seeded tree models: gnarled oak (4), skeletal deadwood (4), crooked ash (4), thornwood (3), withered spire (3).
- Bent segmented trunks, exposed roots, tapered branches, recursive forks, fine twigs, charcoal bark and individual pointed, creased leaves. Deadwood has no leaves; other types differ in branch spread, lean and foliage density.
- New public/tree-models.js produces deterministic geometry descriptors without external libraries. public/world.js renders six tapered-cylinder instance groups and an individual leaf instance batch.
- Tests: both JS modules parsed; 18 trees, 5,654 wood segments, 9,603 leaves, four completely bare trees, all generated transforms finite. Exact coordinates of trees, rocks, shrubs, berry bushes and collision centers preserved from v0.1.6. Existing 36 x 36 map, eight berry bushes and player scale unchanged.
- Limitations: procedural low-poly models, no live WebGL screenshots or mobile FPS measurements; increased geometry and shadow cost may need tuning. No changes to harvesting or collision behavior. Next: review deployed silhouettes, leaf readability and mobile performance, then resource gathering.
- Cloudflare configuration unchanged. Changed files: public/tree-models.js, public/world.js, DEVELOPMENT_PROGRESS.md.

## v0.1.8 — Branching Bushes and Dark Zone Boundary (2026-12-02)
Status: committed on main; live browser acceptance pending.

- Replaced spherical ordinary shrub and berry foliage with branching woody stems and individual pointed leaves. Three ordinary shrub styles (thorn scrub, broadleaf, wiry bramble) and four berry bush styles (compact, spreading, upright, irregular). Only the berries retain rounded geometry.
- Verified 32 ordinary shrubs, 8 berry bushes, 1,215 woody segments, 4,161 individual bush leaves and 120 visible fruits. All geometry descriptors finite, syntax parsed, exact tree/rock/shrub/berry coordinates preserved. An initial random-stream mismatch was corrected before integration.
- Added four animated dark fog rings outside the 36 x 36 zone, darker decorative exterior ground, dashed terrain-following boundary markers and an approach warning within 1.3 units of the map edge. Square minimap now displays the entire marked perimeter.
- Actual movement boundary remains unchanged; travel to a world map is not implemented. No change to resource harvesting, player scale or current 18 trees.
- Limitations: live WebGL shader compilation, fog appearance, bush readability and mobile FPS not verified. Next: visually review the deployed build and implement resource gathering or zone travel when requested.
- Changed files: public/bush-models.js, public/world.js, public/index.html, DEVELOPMENT_PROGRESS.md. Cloudflare settings unchanged.

## v0.1.9 — Textured Dark Mist and Angular Stones (2026-12-02)
Status: committed on main; revised live rendering pending.

- Owner screenshot of deployed v0.1.8 showed nearly black exterior with a blurred boundary rather than recognizable fog. Replaced four near-black sheets with three animated, layered slate-gray mist sheets using multiscale noise, drifting billows and wisps, visible tonal contrast and lower upper-layer opacity. Exterior ground lightened slightly; fog remains outside playable bounds. Extended decorative surround.
- Replaced round-looking stone resources with four original angular mesh families: fractured slab, jagged shard, split boulder and weathered flint, with uneven polygon rings, slanted fracture faces, darker muted gray palettes and per-face shading. Small decorative gravel also uses angular geometry.
- Existing map generation and collision unchanged: 36 x 36 tiles, 18 trees, 13 stone nodes (4/3/3/3 by variant), 32 shrubs and 8 berry bushes. Exit marker retained.
- Verification: JS syntax parsed; generated all four rock shapes with a lightweight geometry test harness, 36/30/42/36 triangles, all finite and nondegenerate. No live WebGL shader compilation or FPS measurement for the new version. Initial contrast is an artistic default subject to owner feedback.
- Changed files: public/world.js, public/index.html, DEVELOPMENT_PROGRESS.md. Cloudflare settings unchanged. Next: review the updated mist and rocks in the deployed browser, adjust if necessary, then continue resource gathering or owner-directed work.

## v0.1.10 — Custom Character Integration (2026-12-02)
Status: loader committed on main; binary asset upload pending.

- Owner supplied character_medieval_lowpoly.glb (2,572,732 bytes, 18 mesh nodes, embedded textures, no skeleton or animations). Edited its shoulder/arm/body/nail vertex positions and normals to lower both hands beside the hips. The output character_medieval_arms_down.glb is 2,572,872 bytes; original mesh indices, textures and materials preserved. Static approximate pose, not a rig.
- Numeric checks: hand centers moved from approximately x +/-0.818, y 1.138 to x +/-0.305, y 0.790 in model space; modified coordinates finite. Live visual inspection and shoulder clipping checks pending.
- Added Three.js r170 GLTFLoader integration in public/world.js. Fits the model to approximately 1.13 world units tall (retains existing parent scale .64), centers it, aligns feet to terrain, enables shadows and hides the placeholder only after successful load. Movement and collision unchanged.
- The edited GLB was produced in the chat sandbox, not committed: GitHub connector has no direct binary transfer from that sandbox. Owner must upload the edited file to public/assets/character_medieval_arms_down.glb via GitHub. public/assets/README.md contains the required path. Public distribution requires appropriate asset rights.
- JS syntax passed; browser asset loading and pose appearance still unverified. Next: upload GLB, verify deployed character, then plan skeletal rig and animations if requested.
- Changed files: public/world.js, public/index.html, public/assets/README.md, DEVELOPMENT_PROGRESS.md. Cloudflare configuration unchanged.

## v0.1.10 — Binary asset transfer completed (2026-12-02)
Status: character GLB committed on main; deployment/browser validation pending.

- Uploaded the edited GLB from the chat sandbox into Google Drive, then fetched complete base64 bytes through the Drive connector and created a GitHub binary blob. Created a tree based on the current commit, created a child commit, compared changes before advancing main without force. The comparison showed exactly one added file and no deletions.
- Asset path: public/assets/character_medieval_arms_down.glb. Size: 2,572,872 bytes. Git blob SHA: 39da1a8bd6155bb913ee08f49195e6e574e74e0b, matching the local GLB git hash exactly.
- Asset commit: 6b5ea72633bd863eeafd54e2032ffa6f163c5613. Drive backup: https://drive.google.com/file/d/1YpgoxUXrs-c0kqRDhg2xGGyfkC0B0wpq/view (sharing permissions unchanged).
- Reusable binary workflow: upload verified sandbox file URI via Drive upload_file; verify Drive metadata and fetch bounded raw bytes with base64 explicitly enabled when required for GitHub; pass the returned bytes directly to GitHub create_blob without printing base64; create tree preserving existing files, create commit, compare, and advance main with expected head. Verify blob hash and update progress.
- No manual upload required. Existing loader, scale, controls, map and resources unchanged. GLB is static and has no skeletal animations. Cloudflare deployment and rendered pose remain unverified.


## v0.1.11 — Backpack Inventory Foundation (2026-12-02)
Status: inventory source prepared and committed with this checkpoint; live browser and deployment acceptance pending.

- Owner requested an inventory bag directly under the minimap with 16 slots. Added a dark fantasy backpack button, occupied-slot count, and collapsible 4 × 4 grid. Opens by click/tap or B; Escape closes it. Starts closed and empty. Compact/short-screen layout is provisional.
- New public/inventory.js exports the in-memory inventory model with 16 fixed positions, validated slot assignment/clearing, copied snapshots and change subscriptions. HUD renders item name/count when a future system assigns a slot. No starting items, gathering, stacking rules, drag/drop, item use or persistence yet.
- Tests actually run: model initialization, fixed capacity, valid assignment, out-of-range and invalid item rejection, snapshot isolation, notification, filling all 16 slots, clearing and unsubscribe. HTML insertion anchors checked. No actual browser rendering, mobile input/overlap or deployment checks performed.
- Changed files: public/index.html, public/inventory.js, DEVELOPMENT_PROGRESS.md. Existing world.js, map, resource placement, GLB, movement and Cloudflare settings unchanged. Next: owner checks backpack toggle/layout; connect resource gathering and define stack limits.


## v0.1.12 — Large Inventory Screen (2026-12-02)
- Owner correction: remove the 0/16 HUD counter and small dropdown. The icon-only backpack still sits below the minimap. A large centered native dialog with a dimmed world, four-by-four item grid, item inspection panel and explicit close button now opens on tap/click or B. B, Escape, close button and backdrop click close it. Empty slots are visually unnumbered; accessible slot labels remain. Portrait layout stacks details below the grid; short landscape uses a compact side-by-side arrangement.
- Movement input is blocked while the modal is open and previously held movement keys are cleared on opening. World rendering continues; this is not a full game pause.
- References reviewed: LDOE official game interface (https://kefirgames.helpshift.com/hc/en/5-last-day-on-earth/faq/355-game-interface/), LDOE inventory screenshot (https://urbantecno.com/videojuegos/last-day-on-earth-guia-tutorial-jugar-trucos-consejos), Frostborn inventory screenshot in BlueStacks guide (https://www.bluestacks.com/blog/game-guides/frostborn/raid-plunder-real-viking-en.html), and Frostborn inventory overview (https://frostborn-coop-survival.fandom.com/wiki/Inventory). Adopted the dedicated large grid and adjacent context area, not their exact visual assets or slot counts. Item details replace the reference games’ character/equipment area until equipment and preview are implemented.
- AGENTS.md updated to require both reference games for future player-facing design decisions; documented source links, original adaptation and owner priority.
- Validation: structural assertions and simulated DOM interaction tests (16 slots, open, select empty/occupied slot, render quantity, close, B/Escape, backdrop and open event); source change anchors checked. Actual browser rendering, native dialog focus, touch layout and deployment not verified. Gathering, equipment, live character preview, stack rules, drag/drop and persistence remain pending.
- Changed public/index.html, public/inventory.js, public/world.js (input guard only), AGENTS.md and DEVELOPMENT_PROGRESS.md; terrain, character and deployment configuration preserved.


## v0.1.13 — Berry Gathering (2026-12-02)
- Reference research: LDOE official interaction interface https://kefirgames.helpshift.com/hc/en/5-last-day-on-earth/faq/355-game-interface/ and berry yield https://last-day-on-earth-survival.fandom.com/wiki/Berry_Bush ; Frostborn berry yield https://frostborn-coop-survival.fandom.com/wiki/Baldr%27s_Cliffs and resource storage https://frostborn-coop-survival.fandom.com/wiki/Inventory . Adapted nearby interaction and three-berry yield, original visuals and HUD.
- Eight original bushes are harvestable once per session. Walk within 1.45 world units, press E or tap the context Gather button. Three berries transfer directly into existing backpack stacks (20 per slot, provisional), with a pickup toast. Full/insufficient space rejects the entire pickup without consuming fruit. Red fruit instances disappear and the minimap marker is removed; foliage remains. Original positions/geometry unchanged; nodeId added to fruit descriptors only.
- New gathering.js contains pure proximity and pickup logic. Inventory gains atomic addItem and original CSS berry icon. No inventory HUD counter. Inventory modal blocks pickup. No harvesting animation, consumption, regrowth or persistence yet; refresh resets the world and inventory.
- Tests run: proximity rejection, valid pickup, depletion/repeat rejection, stacking, 24-berry split (20+4), full-inventory rejection, atomic rejection when only one unit fits, invalid count. Structural replacement anchors checked. No live browser/WebGL, touch or deployed version testing. Next: owner test, resource expansion and persistence when requested.
- Changed public/index.html, public/inventory.js, public/world.js, public/bush-models.js, public/gathering.js, DEVELOPMENT_PROGRESS.md. AGENTS.md remains authoritative. Cloudflare settings unchanged.

## v0.1.14 — Woodcutting, Mining and Auto Gather (2026-12-02)
- User requested tree chopping, stone mining, bottom-right held-item HUD and bottom-left Auto Gather. Reference research: LDOE official interface https://kefirgames.helpshift.com/hc/en/5-last-day-on-earth/faq/355-game-interface/ and beginner guide https://last-day-on-earth-survival.fandom.com/wiki/Beginner%27s_Guide (auto left, quick access, tool collection); Frostborn tools https://frostborn-coop-survival.fandom.com/wiki/Category%3ATool and version history https://frostborn-coop-survival.fandom.com/wiki/Version_History (auto and quick slots). Adopted user-preferred left auto position and original dark HUD.
- Trees and stones require three interactions with 650ms cooldown, yield three units and remove their instance transforms and collision upon completion. Berries still yield three immediately. Starter axe/pickaxe occupy two backpack slots; tools automatically become held when used; inventory Hold item toggles held state; bottom-right slot opens inventory. No 3D held tool mesh, tool durability or animations yet. Stack size 20; failed transfers preserve nodes.
- Auto button/G toggles local automatic harvesting; collision-aware 0.5-unit grid search walks to a reachable resource. Stops on manual movement, manual interact, inventory opening, blur, missing tool, insufficient space or no reachable nodes. Mobile auto sits above left direction pad to prevent overlap. No combat or online automation.
- Logic tests: three hits, depletion, duplicate rejection, berry compatibility, full inventory and missing tool rejection, path around synthetic obstacle, unreachable target. Source insertion anchors checked. Actual browser/WebGL, real-map routing and mobile layout not tested. Refresh resets session. Files changed: index.html, inventory.js, world.js, gathering.js, progress. Next: live testing and crafting.

## v0.1.15 — Wooden Starter Tools and Illustrated Items (2026-12-02)
- Owner requested Wooden Axe and Wooden Pickaxe, better item artwork, and a permanent no-plain-shapes visual quality rule. Both starter tools now have brown wooden handles and wooden fantasy tool heads in their original icon art, not metal; this is an artistic in-game choice, not a real tool design. IDs axe/pickaxe remain unchanged so existing harvesting and auto gathering are compatible. Missing-tool messages use the new display names.
- Added five original transparent SVG illustrations (wooden axe, wooden pickaxe, stacked timber, fractured stones and berry cluster) with material colors, grain, faceted shading, highlights and distinct silhouettes. Shared item registry supplies the backpack, selected item panel and held-item HUD; removed emoji and geometric item fallback glyphs. Unknown future item art is blank rather than misleading; new assets must satisfy AGENTS.md. Empty held slot has text only.
- References: LDOE https://last-day-on-earth-survival.fandom.com/wiki/Hatchet and https://last-day-on-earth-survival.fandom.com/wiki/Pickaxe ; Frostborn https://frostborn-coop-survival.fandom.com/wiki/Hatchet and https://frostborn-coop-survival.fandom.com/wiki/Pickaxe . Reference descriptions establish distinct starter tool roles and material progression; wooden heads and original illustrations follow owner's specific request rather than copying reference assets. Reference image appearance was not independently inspected.
- AGENTS.md now requires detailed recognizable player-facing assets, consistent art reuse and documentation of unavoidable placeholders, plus mobile-size review where possible. No changes to resource counts, yields, tool requirements, movement, gathering logic or terrain.
- Validation: structural SVG checks (five unique files, viewBox, closed SVG roots, no external asset dependencies); registry paths/IDs, starter names, no emoji/glyph item renderer, shared render calls and exact replacement anchors checked. Browser rendering and mobile readability are unverified; held tools remain HUD-only, no 3D models or durability. Next: owner visual review and crafting/persistence when requested.
- Changed index.html, inventory.js, world.js, item-icons.js, five SVG files, AGENTS.md and DEVELOPMENT_PROGRESS.md. Cloudflare configuration unchanged.

## v0.1.16 — Ground Pickups and Resource Size Tiers (2026-12-02)
- Owner clarified: small loose stone is picked by hand for 1 Stone, boulders are mined for Rock, fallen logs picked for 1 Wood; trees and boulders have small/medium/large tiers with 3/4/5 yield and 3/4/5 interactions respectively. Tool IDs and 650ms hit cooldown unchanged. Tree tiers ranked by existing heights; boulders ranked by original size and visually scaled to distinct tiers. Added separate Rock inventory ID/art; small Stone uses new single-chip illustration.
- References reviewed: LDOE https://last-day-on-earth-survival.fandom.com/wiki/Limestone_Rock and https://last-day-on-earth-survival.fandom.com/wiki/Home ; Frostborn official https://kefirgames.helpshift.com/hc/en/6-frostborn/faq/196-where-to-find-resources-for-building-and-crafting/ and https://gamingonphone.com/guides/frostborn-beginners-guide-with-tips-and-tricks/ . Ground pickup versus tool-based deposits inspired by these; exact distinct Stone/Rock IDs and size yields/hits are owner-specific design.
- Independent seeded placement targets 12 loose stones and 10 fallen logs, avoiding pond and resources. Three angular stone variants and three irregular bark/end-grain log variants. New pickups support manual/auto gathering, removal, and minimap. Existing tree, berry and boulder centers preserved; boulder collision radii updated for size after existing placement. Visual clearance at enlarged boulders still requires live review.
- Validation: source anchors and pure logic tests for tier assignment, 1-item hand pickups, all three tree/boulder hit/yield tiers, missing tools, full inventory and depletion. No browser/device or exact world placement count validation; logs and stone counts are targets. Next: test actual layout and gathering on deployed map.
- Changed index.html, gathering.js, world.js, item-icons.js, stone.svg, rock.svg and progress. No deployment settings or AGENTS.md changes.

## v0.1.17 — Distinct Tree Silhouettes (2026-12-02)
- Owner reported small/medium/large trees looked alike. Replaced subtle height ranking with three original silhouettes: short thin young trees, medium mature trees, and tall thick ancient trees with broader crooked crowns and more flared roots. Six per tier; five original styles and four deadwood trees retained. Trunk radii, branch reach, limb counts, recursive depth, root count and leaf scale now depend on tier. Existing 3/4/5 chopping interactions and yields remain unchanged. Tree minimap markers vary by tier.
- References checked: LDOE official sapling/size distinction https://kefirgames.helpshift.com/hc/en/5-last-day-on-earth/faq/457-saplings/ and Frostborn camp tree/deadwood variety https://frostborn-coop-survival.fandom.com/wiki/Camp . These establish different recognizable tree categories; exact S/M/L proportions are original owner-specific choices, not verified reference-game dimensions. No reference screenshots visually inspected.
- Actual seeded tree placement expressions and actual old/new geometry generators executed in JS. Verified 18 trees, six per tier, finite geometry, deterministic output, nonoverlapping measured height and trunk diameter bands, four bare trees, geometry budget. Measured height/width/diameter ranges in world units: {"small":{"height":[2.11,2.51],"width":[1.26,2.17],"diameter":[0.21,0.25]},"medium":{"height":[3.52,4.21],"width":[2.49,4.87],"diameter":[0.42,0.48]},"large":{"height":[5.54,6.12],"width":[4.85,6.93],"diameter":[0.74,0.78]}}. Wood/leaves before 5654/9603, after 4731/8307. Tree centers and placement random draws unchanged; collision radii updated after original rock/berry placement, before loose pickups (loose pickup coordinates may shift slightly). Live rendering, crown overlaps, touch readability and FPS remain unverified.
- AGENTS.md now requires physically distinguishable resource tiers. Changed tree-models.js, world.js, index.html, AGENTS.md and progress. Next: owner review at gameplay zoom; adjust silhouettes or spacing if needed. Cloudflare unchanged.

## v0.1.18 — Item Lore (2026-12-02)
- Added original atmospheric descriptions for all six current items (Wooden Axe, Wooden Pickaxe, Wood, Stone, Rock, Berries) to the shared item registry. Inspection now displays category, italic lore and separate accurate gameplay use below quantity. Empty/unknown items hide the lore panel and clear stale content. No changes to harvesting, inventory capacity, tool stats, art or movement.
- Reference research: LDOE item entries https://last-day-on-earth-survival.fandom.com/wiki/Hatchet and https://last-day-on-earth-survival.fandom.com/wiki/Pine_Log ; Frostborn item entries https://frostborn-coop-survival.fandom.com/wiki/Hatchet and https://frostborn-coop-survival.fandom.com/wiki/Pickaxe . Their functional descriptions inform the separation of actual use and original narrative flavor; no prose copied. References are community wiki text, not inspected UI screenshots.
- New lore motifs (forgotten villages, mist and memory) are provisional creative setting details, not a confirmed full story canon. Eating is explicitly unavailable.
- AGENTS.md requires original lore, category and honest functional use for all future items. Added responsive typography in the existing scrollable dialog.
- Validation: actual updated registry executed to confirm full ID coverage, nonempty distinct lore, unknown-item fallback, and simulated DOM inventory selection/reset, quantity update and hold toggling. Browser and mobile layout not tested; no deployment verification.
- Changed item-icons.js, inventory.js, index.html, AGENTS.md and progress. Next: owner review of lore and inventory at gameplay size.

## v0.1.19 — Day and Night Cycle (2026-12-02)
- Added a configurable 720-real-second full day, beginning at 08:00 on Day 1. HUD displays day number, 24-hour time and dawn/day/dusk/night with original compact phase icons. Session clock derives from Three.js elapsed time; may advance when returning from a background tab, and resets on reload (no persistence).
- Smooth keyframe lighting curves change sky, scene fog, existing hemisphere/key light colors and intensities, direction and exterior mist brightness. Night uses cool moonlike illumination with a nonzero ambient floor; dawn/dusk use warmer light. Reuses one shadow-casting directional light and existing fog shader, no extra shadow passes. Minimap remains readable at night. No nighttime enemies, survival penalties, torches, sleep or weather mechanics introduced.
- Reference research: LDOE loading screen https://last-day-on-earth-survival.fandom.com/wiki/Loading_Screen and community time discussion https://www.reddit.com/r/LastDayonEarthGame/comments/1m6hezz/ confirm game time is meaningful and displayed. Frostborn official listing https://play.google.com/store/apps/details?id=valhalla.survival.craft.z and community version history https://frostborn-coop-survival.fandom.com/wiki/Version_History consulted for context; exact Frostborn day/night timing could not be reliably verified. Twelve-minute cycle and lighting palette are original provisional choices for rapid prototype testing, not claimed reference timings.
- Validation: actual pure clock/lighting module executed for full-cycle timing, phase boundaries, midnight rollover, continuous interpolation, nonnegative light floor and finite values over 24h. Source integration anchors and JS syntax checked. Live WebGL shader compilation, night visibility, mobile HUD and FPS remain unverified. Next: owner visual review, tune duration and brightness as needed.
- Changed public/world.js, public/index.html, new public/day-night.js, progress. Existing gameplay and AGENTS.md preserved.

## v0.1.20 — Crafting and Tool Durability (2026-12-02)
- Original crafting icon beside backpack, C shortcut, dedicated responsive dialog with illustrated Wooden Axe/Pickaxe, lore, ingredient availability, durability and craft buttons. Both recipes cost 3 Wood + 2 Stone (virtual gameplay balance, no workbench); each tool has 30 hits. Starter tools retained. No Rock requirement, so replacements can be made from loose pickups.
- Each tool occupies an independent slot; preferred held slot is used when compatible, otherwise first matching tool. Wear applies to successful hits, including final hits. Final reward and wear committed atomically; broken tool removed and slot may accept reward. On break held slot clears and auto gathering stops; partial node work retained. Inventory and held HUD show green/amber/red durability bars and exact values in details/HUD. Crafting consumes ingredients and adds output atomically, including when ingredients free an inventory slot. Opening crafting cancels auto and blocks world movement/interaction. No persistence, repairs, skill progression or 3D tool model.
- References: LDOE https://last-day-on-earth-survival.fandom.com/wiki/Hatchet and https://last-day-on-earth-survival.fandom.com/wiki/Pickaxe ; Frostborn https://frostborn-coop-survival.fandom.com/wiki/Pickaxe and https://gamingonphone.com/guides/frostborn-beginners-guide-with-tips-and-tricks/ . Both use craftable starter tools and wear; exact costs/durability chosen for Makabayan's prototype, not copied.
- Validation: executed actual inventory and gathering modules for starter stats, separate tool slots, recipe costs, full inventory rollback, capacity freed by ingredients, preferred tool wear, last-hit break/reward, blocked final hit rollback, partial node progress and no-tool pickups. JS parse checks for changed modules and integration anchors. Browser layout, modal input and live deployment not verified.
- Changed inventory.js, gathering.js, world.js, index.html, item-icons.js, new crafting.js/crafting-rules.js, AGENTS.md and progress. Next: owner review, persistence and recipe expansion.

### v0.1.20 follow-up — Hatchet and Pickaxe material correction
- Owner renamed Wooden Axe to Hatchet and specified stone heads for both tools. Display names now Hatchet and Pickaxe; stable internal IDs axe/pickaxe unchanged. Recolored original SVG tool head artwork to gray stone with chipped facets, cracks and highlights; wooden handles and bindings retained. Lore reflects stone heads; original item registry continues to serve crafting, backpack and equipped HUD.
- Reference verification: LDOE https://last-day-on-earth-survival.fandom.com/wiki/Hatchet and /wiki/Pickaxe; Frostborn https://frostborn-coop-survival.fandom.com/wiki/Hatchet and /wiki/Pickaxe describe craftable gathering tools with wear. Original 30-hit balance and 3 Wood + 2 Stone recipes retained.
- Tests: actual registry and inventory/gathering code executed for new names, crafting, tool wear, breakage and replacement; SVG structural/color checks. Live visual/device testing still pending.

## v0.1.21 — Night Visibility and Unified Rock (2026-12-02)
- Owner screenshots of v0.1.19 show nearly invisible terrain and player at dusk/night despite working HUD. Exponential fog at the fixed isometric camera depth (~49 units) was a major source-level cause: night density .034 produces about 94% fog blending at the center. Replaced it with linear depth fog starting at 96–104 units, beyond the playable map, and retained independent exterior mist. Night ambient/key intensity increased from .67/.28 to 1.28/.88; dawn and dusk brightened. Phase timing and 12-minute cycle unchanged. No new lights/shadow passes.
- Owner corrected mineral economy: removed Stone from active item names, icons and lore registry. Loose rock pickup and all boulder sizes now reward the same Rock ID, shared artwork and stack. Both existing starter recipes cost 3 Wood + 2 Rock. Node size, hit requirements, yields, tool durability and placement streams unchanged. Old stone SVG remains an unused historical asset; no active gameplay references. No save migration required for current session-only state.
- AGENTS.md explicitly records connected GitHub read/write workflow, lighting readability and single Rock identity. Routine corrective changes based on owner feedback, not new reference-game mechanics. 
- Validation: actual JS modules parsed and executed; tested clock rollover, phase lighting floors/continuity, conservative camera-depth bound vs fog near plane, ground/mined Rock stacking, both recipes and tool breakage, hand pickup without tools and registry coverage. Browser rendering, mobile performance and Cloudflare deployment still unverified. Screenshot evidence is from pre-fix v0.1.19.
- Changed day-night.js, world.js, index.html, crafting-rules.js, gathering.js, item-icons.js, AGENTS.md and progress. Next: check refreshed v0.1.21 at dusk/night and verify crafting using mined and loose Rock.

## v0.1.22 — Fist, Quick Slots and Dark Grass (2026-12-02)
- Owner requested a fist icon instead of Empty hand text, quick item slots, and darker natural grass instead of plain triangles. Added original illustrated wrapped fist (HUD-only, not an inventory item or combat mechanic), fixed equipped-slot dimensions, three quick slots with starter Hatchet/Pickaxe in 1/2 and empty 3. Select backpack item then assign Slot 1/2/3; same assignment clears it. Click or 1–3 selects/toggles; 0 unequips. Empty quick slot opens backpack. Held item button unequips or opens backpack when unarmed. Quick references track slot+item ID; broken/depleted/replaced entries clear; durability/count mirrors inventory. Session-only, no item duplication.
- Replaced two-triangle grass with 3 deterministic folded tapered leaf tuft meshes (7/9/11 blades, curved over four sections). Charcoal/moss green palette, low-profile irregular blades; three instanced batches, no added shadow casting. Original grass centers/count/random draws preserved; no change to resource positions, collision or gathering. Increased grass triangle cost relative to the simple cards; live FPS not measured.
- Research: LDOE official interface https://kefirgames.helpshift.com/hc/en/5-last-day-on-earth/faq/355-game-interface/ and Frostborn community version history https://frostborn-coop-survival.fandom.com/wiki/Version_History describe quick-access slots. Forest ground-cover context from LDOE https://last-day-on-earth-survival.fandom.com/wiki/Beginner%27s_Guide ; Frostborn visual grass reference not independently verified. Original slot layout, fist and grass design follow owner preferences.
- Validation: actual quick-slot state and inventory modules executed for assignment, toggle, duplicate prevention, durability update, breakage and consumed stack clearing; grass generator tested for deterministic, finite, nondegenerate geometry and variant counts. JS parse and integration checks. Live HUD layout/appearance and grass performance unverified.
- Changed inventory.js, index.html, world.js, new quick-slots.js, grass-models.js and assets/ui/fist.svg, AGENTS.md and progress. Next: inspect mobile layout and actual grass contrast at night.

## v0.1.23 — Quick Pocket Swapping (2026-12-02)
- Owner reported selected quick item remained in its box. Quick pocket selection now swaps its item with the active hand: from fist, selected pocket becomes empty; from a held item, the outgoing item occupies the selected pocket. Empty pocket stows the active item; 0 or held-item button returns active item to a vacant pocket where possible, otherwise it remains in backpack. Inventory assignment of an active item stows it; auto gathering's existing holdSlot path uses the same exchange. Active item no longer duplicated in the quick row. Backpack remains authoritative storage, not extra capacity. Count/durability are shared with inventory and preserved.
- References reviewed: LDOE official https://kefirgames.helpshift.com/hc/en/5-last-day-on-earth/faq/355-game-interface/ and https://last-day-on-earth-survival.fandom.com/wiki/General_Tips/FAQ (quick swap/use); Frostborn https://frostborn-coop-survival.fandom.com/wiki/Version_History (quick slots for equipment/consumables). Exact Frostborn swap behavior not established; Makabayan uses owner's requested exchange model. No combat/food use added.
- Validation: actual inventory/quick-slot modules exercised with simulated DOM for click and keyboard swaps, outgoing item, stow, return, manual equip, broken item and durability. JS syntax and HTML anchors checked. Live rendering/input and Cloudflare deployment unverified. Existing gathering automatically chooses compatible tools; no new gameplay effects for held resources.
- Changed quick-slots.js, inventory.js, index.html, AGENTS.md and progress. Next: verify on desktop/mobile.

## v0.1.24 — Farming foundation (2026-12-02)
- Hoe: 3 Wood + 2 Rock, 40 durability; Watering Can: 4 Wood + 2 Rock, six refillable charges, empty when crafted. Equip, face a tile and E/interact to till or water; refill near pond. Distinct furrows, darker wet soil, grass cleared. Duplicate actions consume nothing. Both tools work with quick pockets and crafting. No seeds/crop growth/drying or persistence yet. Original farming rules; specific LDOE/Frostborn hoe/can equivalent not established.
- Validation: actual state tests for crafting, nonstackable charges, blocked tilling, repeated actions, refill, watering and atomic material spending; changed JS syntax checked. Browser rendering and controls unverified. Building completed in follow-up entry below.

### v0.1.24 — Level-one construction and ruined house
- Deterministic roofless 3x2 starter ruin near spawn if clear patch found, five plank floor tiles, jagged broken timber walls, intact wall/window and operable door. Stone footings, timber frame, plank variation, nail heads. Instanced batches per piece; no new resource placement RNG. Floor walking height adjusted. Walls/closed doors collidable; open doors passable; door closing blocked while player in doorway.
- Build icon below minimap, V toggle, select level-one floor/wall/door/window, tap ground to snap tile and nearest edge, R rotates edge, Place confirms. Shared edges cannot overlap; floor required for edge; ruined edges can be replaced; farm tiles cannot become floors; valid dry clear ground required; construction consumes Wood/Rock atomically. Floor 2 Wood, wall 2 Wood, door 3 Wood, window 2 Wood + 1 Rock. Build HUD shows materials and green/red outline; minimap shows floors and soil. No roof, demolition, higher levels, room-enclosure restrictions or persistence. Door opens immediately rather than animated.
- Reference: LDOE official https://kefirgames.helpshift.com/hc/en/5-last-day-on-earth/faq/38-how-can-i-upgrade-floor-and-walls/ and Frostborn official https://kefirgames.helpshift.com/hc/en/6-frostborn/faq/191-how-do-i-build-my-base/ plus https://kefirgames.helpshift.com/hc/en/6-frostborn/faq/198-how-to-improve-the-floor-and-the-walls-of-the-base/ establish build mode below minimap, floor-first construction and material-driven progression. Frostborn camp https://frostborn-coop-survival.fandom.com/wiki/Camp lists floors/walls/windows/doors by tier. Makabayan's costs/layout/geometry original provisional choices; not exact feature parity.
- Validation: actual state modules executed for shared edges, floor support, blocked placement, insufficient resources, replacement of ruins, door collision and atomic consumption; JS syntax checked. Actual WebGL rendering, starter ruin location, UI, FPS and Cloudflare deployment remain unverified. Next: owner review, farming crops, demolition, upgrades and persistence.
- Changed world.js, index.html, new building.js, AGENTS.md and progress.

## v0.1.25 — Inventory organization and base overview building (2026-12-02)
- Backpack pointer drag/drop moves into empty slots, swaps occupied different items and merges matching resource stacks up to 20. Sort groups tools/resources and compacts/merges stacks; preserves individual tool durability and can water. Remaps active hand and quick references, deduplicates merged references, preserves single source of inventory truth. Mouse/touch pointer capture and cancellation; Sort button and drag feedback.
- Build mode zooms out automatically to fit the 36x36 zone (aspect-aware), pans independent of player via drag/WASD/arrows/touch pad, permits remote placement, restores previous camera zoom on exit. Grid and filled green/red selection; auto-select nearest valid tile/edge on enter/type change and after successful placement; manual selection and rotate retained. Enter confirms; materials checks unchanged. Green indicates geometrically valid even when material cost not met. Normal action HUD hidden in build mode. Floors can cover ordinary grass and uneven dry terrain; support posts extend down to terrain. Decorative cover cleared where rooted on floor; live resources, berry bushes, water, farm tiles and existing boundary setback still protected. No demolition/upgrades/persistence.
- References: official Frostborn https://kefirgames.helpshift.com/hc/en/6-frostborn/faq/191-how-do-i-build-my-base/ and LDOE https://kefirgames.helpshift.com/hc/en/5-last-day-on-earth/faq/36-how-do-i-build-my-base/ confirm dedicated build mode; exact zoom/automatic selection behavior follows owner request rather than verified exact reference-game implementation.
- Validation: actual JS state tests for inventory move, merge, sorting, individual wear/water, reference remapping, auto placement, bounds, aspect-dependent overview and distant construction; changed JS parse checked. Browser pointer behavior, visual grid/preview, performance and Cloudflare deploy unverified.
- Changed inventory.js, quick-slots.js, building.js, world.js, index.html, AGENTS.md and progress. Next: visual review and persistence.

## v0.1.26 — Test controls, hand drag and local autosave (2026-12-02)
- Backpack active-hand drop target uses existing holdSlot swap logic; shows equipped item or fist. Tap fallback retained. TEST panel free crafting and free building toggle independently, normal costs return on reload. Free craft still respects inventory capacity; free build respects ground/edge validation. Direct next dawn 06:00, day 12:00, dusk 18:00, night 22:00 and +1-hour skips; no speed multiplier. Game clock advances from saved elapsed seconds.
- Versioned localStorage snapshot, same origin/browser: 16 slots, individual wear/charges, held and quick references, resource remaining quantities and partial hits, floors/walls/doors including ruin state and open doors, farm wet/dry tiles, player x/z/facing, world clock. Restore visuals, rebuild collisions and resume clock. Save on completed actions, queued inventory/equipment mutations, every two seconds, visibility hidden/pagehide, and manual Save now. Invalid existing saves protected against overwrites; unavailable storage visibly reported. No cross-device sync or retroactive recovery of pre-v0.1.26 session state. Multiple concurrent tabs not synchronized. Test-created progress is saved.
- Validation: JS syntax, free cost/capacity and placement rules, time skips, storage round trip and invalid/unavailable handling, equipment restore verified in pure module tests. Browser UI, actual reload/restored 3D scene, device storage policies and deployment not verified. Routine testing/persistence work; no new reference-game design.
- Next: live reload smoke test, export/import backup, crops and animation integration.

## v0.1.27 — Demolition and wooden chests (2026-12-02)
- Destroy tab in zoomed-out Build Mode: tap actual structure mesh, red bounding selection, Destroy then Confirm destroy. No material refund (provisional). Removes exact mesh and collision state; floor cannot be removed under a chest or if sole support for an edge; shared supported edges are redrawn. Decorative cover restored from cached original instance matrices. Removal autosaves and demolished starter ruin pieces stay absent after reload.
- Wooden Chest: 5 Wood + 2 Rock, crafted into backpack then placed through Chest in Build Mode on a free floor tile, consuming one crafted chest; free craft/build switches supported independently. Original coffer artwork and timber/iron detailed instanced model. Chest blocks movement; nearby E opens dedicated two-grid modal with twelve independent slots. Tap stack or tool to transfer either way; all-or-nothing when target full, preserves wear/water. Nonempty chests cannot be demolished. Empty chest destruction has no refund. Placed chest contents persist in optional chests array compatible with existing version-1 saves; old saves without chests remain valid. No drag transfer, chest upgrades or cloud sync yet.
- Reference design: LDOE small box https://last-day-on-earth-survival.fandom.com/wiki/Small_Box (crafted storage, build placement, protection of filled storage); LDOE official base builder https://kefirgames.helpshift.com/hc/en/5-last-day-on-earth/section/10-getting-started-1694691663/ (remove structure in Build Mode); Frostborn small chest https://frostborn-coop-survival.fandom.com/wiki/Small_Chest (craftable floor storage), official build https://kefirgames.helpshift.com/hc/en/6-frostborn/faq/191-how-do-i-build-my-base/ (floor-first). Makabayan original costs, capacity, selection and protection rules.
- Validation: actual JS module tests for demolition support/shared edge/collision, nonempty chest protection, crafting, placement, transfers and full rollback, old/new save validation and round trip. Changed module syntax verified. Actual browser UI, WebGL visuals, refresh behavior and Cloudflare deployment not verified.

## v0.1.28 — Bulk storage and timed crafting
- Chest and backpack Sort, Put All and Take All. Bulk transfers fill available stacks and slots in source slot order; overflow remains in source; individual tools and water state preserved. Explicit Put All includes equipped items and clears affected references. Tap transfers still work.
- One crafting job: Hatchet 3s, Pickaxe/Hoe 4s, Watering Can 6s, Chest 8s. Materials deducted once at start; completed output waits for space. Free Craft instant; cannot start a second job during paid craft. Progress bar plus HUD, real wall-clock time independent of day/night skips. Optional craftJob in existing save schema preserves pending work across reload, old saves remain valid. No cancellation or multi-job queue.
- References: LDOE community https://www.reddit.com/r/LastDayonEarthGame/comments/1mg2bfp/ describes bulk deposit and https://www.reddit.com/r/LastDayonEarthGame/comments/1qweb1h/latest_update/ mentions Take All; Frostborn https://frostborn-coop-survival.fandom.com/wiki/Workbench lists material/time crafting. Exact hand-craft timings and Frostborn bulk controls not verified; our rules are original provisional choices.
- Validation: JS syntax, bulk partial stack transfers, per-item state, timed start/completion, full-backpack protection, pending restore, free craft and save validation tested. Live UI and deployment not verified. No replacement chest model received as a usable GLB; existing art retained.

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
