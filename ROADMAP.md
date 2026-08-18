# Roadmap and Milestone Status

This file originally documented the visual-rebuild plan after the first sprite UI was rejected as “too flat, too ugly.” It is retained as a completed/deferred milestone record.

## Completed in v1

- [x] DOM-independent deterministic engine
- [x] Complete ten-floor loop, permadeath, victory, and scores
- [x] 42 monsters, 64 items, eight affixes, five NPC arcs, 100 flavor lines
- [x] Canvas scene renderer replacing the DOM tile grid
- [x] Animated hero, monsters, features, and combat effects
- [x] Smooth camera interpolation
- [x] Fog, radial lighting, shadows, and visual depth
- [x] Slash/hit/death effects, particles, damage numbers, and screen shake
- [x] Procedural offline sound effects
- [x] Game-first layout with overlay panels
- [x] Touch buttons, click-adjacent input, keyboard input, and reduced-motion CSS
- [x] Coherent CC0 visual family with exact local provenance
- [x] Machine-checked sprite manifest
- [x] Deterministic tests and integration/security verifier
- [x] 10,000-run balance simulation
- [x] Real-browser resource, animation, interaction, and canvas checks
- [x] Complete public documentation and GitHub publication workflow

## Candidate v1.x improvements

### Gameplay depth

- [ ] Authored room templates composed by seeded generation
- [ ] Distinct floor-five and floor-ten boss mechanics
- [ ] Secret rooms, vaults, and readable environmental landmarks
- [ ] Longer NPC dialogue trees and persistent narrative flags
- [ ] More meaningful artifact behavior beyond inventory flavor
- [ ] Tactical tile-by-tile simulation in addition to the statistical policy

### Presentation

- [ ] Directional walk/attack animation states
- [ ] Animated doors and chest interaction states
- [ ] Floor-specific palettes and environmental effects
- [ ] Positional ambient loops with separate music/SFX controls
- [ ] Boss introductions and floor transitions
- [ ] Capture and publish an optimized gameplay GIF/video

### Accessibility and mobile

- [ ] Swipe-to-move gestures
- [ ] Explicit high-contrast and color-vision modes
- [ ] More complete screen-reader narration of nearby state
- [ ] Configurable animation intensity beyond OS reduced-motion
- [ ] Mobile landscape layout and safe-area testing

### Engineering

- [ ] Split minified one-line legacy UI/CSS sources into maintainable formatted modules
- [ ] Add Playwright browser tests in CI
- [ ] Add screenshot regression baselines after a reliable image-analysis path exists
- [ ] Development-time Tiled JSON import for authored templates
- [ ] Add a release archive and changelog automation

## Non-goals unless product direction changes

- Multiplayer
- Mandatory accounts or cloud saves
- Runtime AI calls
- Runtime asset/CDN dependencies
- 3D rendering
- Native mobile wrapper

The central constraint remains: Underlore should be cloneable, auditable, and playable offline with a current Node installation and a browser.
