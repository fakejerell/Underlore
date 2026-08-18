# Underlore: Complete Project History

This document records how Underlore moved from a broken prototype to a verified offline browser RPG. Dates and milestone hashes come from the repository’s Git history. Test and balance figures come from commands preserved in the repository.

## 1. Origin

Underlore began during a broader autonomous AI engineering session that also involved research tools named Atlas and Agora. It was not initially the main product. The local directory contained a small JavaScript roguelike foundation with seven source/package files, but it was not shippable:

- no browser entry page;
- no user interface;
- no static server;
- a syntax defect;
- an invalid test command;
- sparse game content;
- no asset system;
- no verification beyond isolated logic;
- no repository remote or release documentation.

The first goal was simply to establish a trustworthy baseline and determine whether the game logic was worth preserving.

## 2. Milestone timeline

All milestones were committed on **2026-08-18**.

| Commit | Milestone | What changed |
|---|---|---|
| `f4ecae3` | Stub baseline | Preserved the original seven-file prototype before reconstruction. |
| `c5c4a01` | Playable offline Underlore | Rebuilt the engine/content, added browser UI, static server, tests, verifier, and balance simulation. |
| `66362a7` | Sprite-based RPG | Replaced ASCII/full-map presentation with a camera, RPG HUD, onboarding, equipment UI, and Kenney CC0 sprites. |
| `de30d8a` | Canvas, lighting, and audio | Replaced the DOM tile grid with a canvas scene and added lighting, particles, shake, damage feedback, and procedural audio. |
| `f4585c4` | Game-first presentation | Made the dungeon dominant and moved character/inventory/quest/history into overlay drawers. |
| `e259d29` | Animated CC0 art system | Integrated DungeonTileset II and o_lobster effects with animation, wall selection, floor variety, props, and machine-checked provenance. |

## 3. Phase one: preserve, inspect, and rebuild the core

The original files were committed untouched as `f4ecae3`. That baseline mattered because later changes could be compared against a real starting point instead of an overwritten memory of it.

The engine was then rebuilt around several invariants:

- seeded randomness must remain deterministic;
- map generation must produce a connected playable region;
- stairs must be reachable;
- game commands must stop after permadeath;
- content must be structured data, not hard-coded presentation;
- the engine must not depend on the browser DOM.

The content expanded to:

- 42 monsters;
- 64 base items across four categories;
- eight procedural affixes;
- ten floor themes;
- five NPC arcs;
- 100 flavor lines.

A zero-dependency Node server, browser entry page, UI module, deterministic tests, integration verifier, and 10,000-run balance harness were added. The package test command was corrected from an invalid directory invocation to `node --test test/*.test.js`.

### Balance iteration

The first simulation was too generous, with a 17.3% completion rate. The model was tuned until 10,000 seeds produced:

- 1.02% conditional death on floor one;
- 46.43% conditional death on floor ten;
- 12.14% overall completion.

The simulator is explicitly a statistical policy model, not a pixel-perfect tactical player. Its job is regression detection and pressure measurement, not proving optimal play.

### Result

Commit `c5c4a01` delivered a complete offline game loop: movement, FOV, combat, inventory, equipment, NPC decisions, events, progression, ten floors, permadeath, victory, and local scores.

## 4. Phase two: the first visual redesign

The first working UI was functionally complete but visually resembled a data dashboard. The user asked for a more approachable RPG presentation with sprites.

Kenney Tiny Dungeon was selected as the first art source because its CC0 license was included and independently verifiable. All 132 tiles were vendored locally. The interface gained:

- a 17×13 camera instead of the entire map;
- sprite terrain, actors, loot, and features;
- portrait and stat cards;
- health and experience bars;
- equipment slots and inventory cards;
- quest tracking;
- enemy health bars;
- onboarding;
- touch controls;
- floating event feedback.

A real-browser check verified 221 viewport cells, nonzero image dimensions, populated HUD elements, keyboard movement, rerendering, and no broken asset requests.

A browser-discovered defect—“restores 0 HP” at full health—was fixed and covered by a regression test.

### The important rejection

The result was technically good but still looked flat. The user’s critique—**“too flat, too ugly”**—changed the project more than any implementation detail. It correctly identified that another CSS pass would not solve the problem. Static 16×16 icons inside DOM buttons could not provide animation, depth, lighting, particles, camera behavior, or convincing combat feedback.

Commit `66362a7` therefore became an intermediate milestone rather than the final design.

## 5. Phase three: renderer reconstruction

The DOM tile grid was replaced with a dedicated HTML5 Canvas renderer while preserving the existing game engine.

The renderer introduced:

- independently animated scene frames;
- sprite loading and semantic asset mapping;
- smooth camera following;
- fog and radial lighting;
- shadows and entity layering;
- particles;
- floating damage numbers;
- screen shake;
- hit feedback;
- pixel-perfect scaling.

A procedural Web Audio module added footsteps, hits, pickups, healing, descents, death, and victory without introducing remote files or npm dependencies.

An inspection caught a subtle loader defect before release: terrain images were mistakenly stored as arrays even though terrain drawing expected individual images. The fix was verified through actual canvas pixel sampling rather than merely checking that a canvas element existed.

Browser evidence then showed non-black rendered pixels, hundreds of unique colors, and a valid 816×624 internal canvas.

Commit `de30d8a` recorded the renderer/audio milestone.

## 6. Phase four: stop looking like a dashboard

Even with a canvas, permanent side panels competed with the dungeon. The layout was redesigned so the world became the primary surface:

- the dungeon expanded to the main width;
- Character, Satchel, Chronicle, and Quest became slide-over panels;
- click-to-move was restored through screen-to-world coordinate conversion;
- panel state and close controls were browser-tested;
- new-game animation loops were guarded against accidental duplication.

Commit `f4585c4` marked the game-first presentation milestone.

## 7. Phase five: cohesive animated art

The user supplied five downloads:

- DungeonTileset II v1.7;
- Fantasy RPG NPC individual frames;
- a standalone `knights.png`;
- Simple Dungeon Crawler v1.1;
- Tiled for macOS.

Every source was inspected before integration.

### Accepted

**DungeonTileset II by 0x72** became the primary visual family. Its source page explicitly identifies CC0 1.0 and permits unrestricted use. It provided terrain, walls, props, characters, enemies, items, and animated features.

**Simple Dungeon Crawler by o_lobster** was also confirmed as CC0 1.0. Only compatible slash, hit, explosion, and death effects were selected so the game would retain a coherent primary style.

### Rejected or excluded

The NPC RAR and standalone knight image contained useful pixels but insufficient embedded provenance. They were not copied into the repository. Tiled was recognized as a development tool rather than a runtime asset and was not bundled.

This decision established a project rule: **a good-looking asset without a verifiable license is not a usable asset**.

### Renderer integration

The renderer was rewritten around named frames instead of opaque tile numbers:

- natural sprite dimensions are preserved;
- tall actors are bottom-anchored so their feet meet the floor;
- player idle/run sequences animate independently;
- monsters use depth-tiered animated families;
- floors have deterministic visual variation;
- walls select edge/corner pieces from map context;
- stairs, fountains, coins, and traps animate;
- props add visual storytelling without changing collision;
- combat effects play at the affected world tile;
- enemy health bars use stored maximum HP rather than estimates;
- a compact in-world HUD keeps health and depth visible.

A semantic sprite manifest maps engine concepts to local paths. The verifier now checks at least 150 referenced assets and fails if any path is missing. The current manifest contains 191 referenced paths with zero missing files.

Browser checks confirmed:

- 183 primary art resources loaded;
- 10 effect resources loaded;
- zero legacy Kenney resources loaded at runtime;
- zero failed resources;
- changing canvas hashes over 350 ms, proving animation rather than a static image;
- a native 16×28 portrait, proving tall sprites were loaded correctly;
- 115,506 visible canvas pixels;
- working movement and HUD updates.

Commit `e259d29` completed the animated art milestone.

## 8. What failed along the way

The project’s failures are part of the engineering record.

### Router and delegation failures

Several attempts to use specialist coding agents failed through repeated HTTP 502s, stale provider responses, and empty completions. External coding CLIs were also unavailable because Claude Code was not logged in, Codex authorization had been revoked, and OpenCode’s configured route failed.

The response was not to fabricate fleet output. Work moved to direct, sequential implementation with local verification at each milestone.

### Asset download failures

Automated itch.io download attempts returned HTML error pages disguised as archives. A guessed GitHub mirror did not exist. The eventual correct solution was for the user to download official archives manually and provide exact local paths.

### Search and vision failures

The configured Tavily backend returned 401 errors. Direct HTTP access was used where possible. The auxiliary vision service repeatedly timed out, so visual approval was never claimed from a tool that produced no result. Browser DOM, resource, geometry, and pixel evidence were used instead, with limitations documented honestly.

### Process-management failure

One server command used shell `&` and was rejected by the execution environment. It was rerun through managed process handling rather than silently assumed successful.

## 9. Why the game became good

No single model output produced the final game. The quality came from a feedback loop:

1. preserve a working baseline;
2. make mechanics deterministic and testable;
3. ship a complete loop;
4. inspect it in a real browser;
5. let human taste reject weak presentation;
6. identify the architectural cause, not just the visible symptom;
7. replace the limiting architecture;
8. audit assets and licenses;
9. verify again after every final edit.

The user served as creative director by refusing “working” as the definition of done. The assistant supplied implementation, integration, documentation, tests, and evidence. Underlore became compelling at the intersection of those roles.

## 10. Release state

At the GitHub publication milestone, Underlore has:

- a complete ten-floor game loop;
- a deterministic and DOM-independent core;
- a fully local canvas presentation;
- audited CC0 art;
- procedural local audio;
- no runtime service dependency;
- deterministic tests;
- an integration/security verifier;
- a 10,000-seed balance benchmark;
- browser runtime evidence;
- complete project, architecture, testing, licensing, and AI-development documentation.

## 11. Lessons worth reusing

1. **Preserve the original state.** A baseline commit creates evidence and makes large redesigns safer.
2. **Separate the engine from presentation.** Underlore could replace its UI twice and its renderer once without rewriting its rules.
3. **Visual defects can be architectural.** CSS could not make DOM buttons behave like a game renderer.
4. **Test claims, not existence.** A present canvas is not necessarily a rendered canvas; pixel and resource checks caught what DOM checks could not.
5. **License review belongs before integration.** Quarantine unclear assets even when they are attractive.
6. **Simulation is not gameplay.** Use it for statistical regression, and state its limitations.
7. **Agents are untrusted collaborators.** Inspect files and rerun tests instead of trusting “complete.”
8. **Human taste is a functional requirement.** The biggest improvement followed a subjective but accurate critique.
9. **Report infrastructure failure honestly.** Provider stalls, search errors, and vision timeouts are not successful evidence.
10. **Run canonical verification after the last edit.** Earlier green tests do not prove the final tree.
