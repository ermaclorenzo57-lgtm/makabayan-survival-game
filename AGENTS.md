# Makabayan Survival — Development instructions

Before editing, read [DEVELOPMENT_PROGRESS.md](DEVELOPMENT_PROGRESS.md), especially its current checkpoint, and inspect the relevant source on main. Do not rely on prior chat history alone.

- Live game: https://makabayan-survival-game.pages.dev/
- Repository: https://github.com/ermaclorenzo57-lgtm/makabayan-survival-game
- Original semi-realistic dark fantasy survival RPG, inspired by Last Day on Earth: Survival (LDOE) and Frostborn: Coop Survival.
- Mandatory design research: before implementing or redesigning any gameplay, HUD, UI, terrain, progression or content feature, look up relevant references from BOTH LDOE and Frostborn (official documentation, gameplay screenshots/videos, or reputable guides). Compare player experience, layout, scale and interactions; record reference URLs, lessons and original design decisions in DEVELOPMENT_PROGRESS.md. If relevant references are unavailable, document the gap rather than inventing them. Use these games as benchmarks, never copy their assets, exact interfaces, branding or proprietary code. Owner instructions and Makabayan’s Philippine-inspired dark fantasy identity take precedence. Routine bug fixes and infrastructure changes need not invent irrelevant game references.
- Mandatory visual quality gate: every new player-facing asset (item, resource, tool, equipment, icon, terrain object, building, character or UI artwork) must be deliberately designed with a recognizable silhouette, material identity, texture/detail, depth or shading and a coherent dark-fantasy palette. Do not ship generic emoji, plain circles, diamonds, blocks, flat primitive-only models or abstract placeholder shapes as finished assets. Use original illustrated SVG/PNG, textured meshes or other appropriate assets; test readability at actual inventory/HUD size and on mobile when possible. Functional empty slots and basic interface borders may remain simple. Document any temporary placeholder and its replacement plan in DEVELOPMENT_PROGRESS.md; do not label it final. Reuse a consistent item artwork registry across backpack, inspection, equipped HUD and future crafting/loot screens. Preserve stable gameplay IDs when renaming or upgrading art.
- Inventory UX baseline: icon-only backpack beneath minimap, no occupied-slot counter on HUD, large dedicated modal with 16 inventory slots, not a tiny dropdown.
- Three.js, JavaScript ES modules, Cloudflare Pages static deployment from public/.
- Preserve the current 36 x 36 base size, spacious tile-relative scale, scattered resources and visual variants unless the owner requests a change.
- Work incrementally, preserve unrelated functionality, and avoid redoing completed work.
- After every development session update DEVELOPMENT_PROGRESS.md with the latest checkpoint, implemented changes, actual validation, limitations and next steps. Update the current checkpoint as well as the historical log.
- Test where possible; distinguish syntax checks from live WebGL/device testing. Never claim successful deployment without confirmation.
- Commit changes to the repository and report the commit/status. If blocked, document the blocker rather than inventing a result.
- Follow the owner's most recent instructions when they supersede these defaults.
