# Underlore — Build Complete

Underlore is a fully offline, zero-dependency browser roguelike. Content is generated at build time and stored in structured JavaScript; the game makes no runtime API or CDN calls.

## Run

```bash
npm start
# open http://127.0.0.1:8765
```

## Verify

```bash
npm test          # deterministic core tests
npm run simulate  # 10,000 seeded balance runs
npm run verify    # asset/server/content/negative-control checks
```

## Implemented

- **Animated CC0 sprite presentation** using DungeonTileset II by 0x72 as the coherent primary art language and o_lobster combat effects: 334 locally vendored PNGs, 191 machine-checked runtime references, natural-aspect bottom anchoring, depth-tiered enemies, wall autotiling, eight stable floor variations, animated hero/monsters/features, props, hit/slash/death effects, lighting, particles, screen shake, damage numbers, and an in-world HUD.
- **Readable 17×13 camera viewport** replaces the original full-map ASCII wall; unseen/remembered/visible states remain distinct.
- **RPG HUD** with portrait, level/renown, health and XP bars, attack/defense/sight stats, equipment slots, item cards, ten-stage quest tracker, enemy health bars, and Hall of Lost Readers.
- **Guided onboarding** explains movement, combat, equipment, and the objective; mobile directional controls support touch play.
- Turn-based 48×27 dungeon; WASD, arrows, click-adjacent, and wait controls.
- Seeded cellular-cave generation with largest-region pruning and reachable stairs.
- Raycast field-of-view with visible, remembered, and hidden states.
- Inventory, weapon/armor equipment, consumables, procedural item affixes, and combat drops.
- Transparent dice log: attack roll, armor, and damage are shown.
- Ten floor themes with room lore and a First Word meta-narrative.
- Five recurring NPC encounters with multi-choice consequences and run flags.
- Permadeath, win state, score, and localStorage high-score table.
- Random events, responsive premium dark UI, offline static server.

## Content inventory (machine-checked)

- Monsters: 42 (minimum 40)
- Base items: 64 (16 each: weapon, armor, consumable, artifact; minimum 60)
- Procedural affixes: 8
- Floor themes: 10
- NPC arcs: 5 with two choices each
- Flavor lines: 100 (minimum 80)

## Balance evidence

`node tools/simulate.js 10000`, seeds 1–10000:

| Floor | Entered | Deaths | Conditional death |
|---:|---:|---:|---:|
| 1 | 10000 | 102 | 1.02% |
| 2 | 9898 | 159 | 1.61% |
| 3 | 9739 | 221 | 2.27% |
| 4 | 9518 | 376 | 3.95% |
| 5 | 9142 | 856 | 9.36% |
| 6 | 8286 | 2680 | 32.34% |
| 7 | 5606 | 945 | 16.86% |
| 8 | 4661 | 1189 | 25.51% |
| 9 | 3472 | 1206 | 34.74% |
| 10 | 2266 | 1052 | 46.43% |

Completions: 1214/10000 (12.14%). Floor-1 death is below 5%; floor-10 completion is uncommon but reproducible.

## Verification evidence

- `npm test`: 8 tests passed; 0 failed.
- Tests cover content thresholds, bounded deterministic dice, 50 generated maps, deterministic replay, equipment/consumables, NPC consequences, permadeath, and full-health event feedback.
- Real browser verification confirmed 183 primary art resources and 10 combat-effect resources loaded, zero legacy Kenney runtime resources, zero failed resources, changing canvas hashes across animation frames, 115,506 visible canvas pixels, populated in-world HUD, keyboard movement, overlay panels, and live rerender.
- Vendored active-art audit: 297 DungeonTileset II PNGs plus 21 o_lobster effect PNGs, with source-page CC0 license records stored locally. Legacy Kenney CC0 art remains for provenance/rollback.
- `npm run verify`: 8 checks passed, including a 191-path sprite-manifest assertion with zero missing assets.
- Verifier constructs 100 seeded games, checks browser assets, boots the real HTTP server, fetches UI/modules, and runs a deliberate path-traversal negative control (expected 404).

## Known gaps

- Balance bot is a statistical policy model rather than a full tile-by-tile tactical player; it measures floor pressure and build effects, not pathfinding skill.
- Browser DOM/server shell is exercised headlessly; visual polish was not screenshot-reviewed because vision tooling is unreliable in this environment.
- NPC arcs are compact two-choice encounters rather than long dialogue trees.
