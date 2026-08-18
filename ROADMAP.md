# Underlore Depth & Polish Roadmap

## Current State (2026-08-18)

- Playable 48×27 roguelike with complete mechanics
- 132 Kenney Tiny Dungeon CC0 sprites vendored
- DOM button grid renderer (17×13 viewport)
- 42 monsters, 64 items, 10 floors, 100 flavor lines
- Tests pass, balance tuned (12% completion, 1% floor-1 death)
- Git: 3 commits

## Problem

**Too flat, too ugly.** DOM tiles can't produce:
- Sprite animation
- Particle effects (hits, healing, level-up)
- Lighting/shadows
- Screen shake, smooth camera
- Damage numbers
- Audio

## Phase 1: Canvas Renderer (Priority)

Replace DOM grid with HTML5 canvas scene renderer.

- [ ] Canvas viewport with sprite batching
- [ ] Animated sprites (idle, walk, attack for player/enemies)
- [ ] Smooth camera interpolation
- [ ] Tile animation (torches, water)
- [ ] Lighting overlay (torch radius, darkness gradient)
- [ ] Keep existing game state/engine unchanged

## Phase 2: Combat Juice

- [ ] Hit particles (slash fx, blood spray, sparks)
- [ ] Damage numbers (float up, fade out)
- [ ] Screen shake on hits
- [ ] Health bar animations
- [ ] Item pickup particles
- [ ] Level-up burst effect

## Phase 3: Audio

- [ ] Combat sfx (hit, miss, crit, death)
- [ ] Ambient loops per floor theme
- [ ] UI feedback sounds (equip, use, descend)
- [ ] Keep game fully offline (vendor all audio)

## Phase 4: Content Expansion

Already meets base thresholds but can go deeper:

- [ ] 20 more monsters (total 62)
- [ ] 30 more items (total 94)
- [ ] 5 more floor themes (total 15)
- [ ] 10 more NPC encounters (total 15)
- [ ] Boss encounters on floors 5 and 10
- [ ] Secret rooms and treasure vaults

## Phase 5: Mobile & Accessibility

- [ ] Touch gesture controls (swipe to move)
- [ ] Larger tap targets
- [ ] Contrast/colorblind modes
- [ ] Screen reader labels
- [ ] Reduced motion mode

## Non-Goals (v1)

- Multiplayer
- Save/load (permadeath is the design)
- Procedural music
- 3D renderer
- Mobile app wrapper
