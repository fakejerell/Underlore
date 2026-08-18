# UNDERLORE

> A dungeon beneath language.

![Underlore gameplay](docs/underlore-gameplay.png)

**Underlore** is a fully offline, zero-dependency browser roguelike about descending through ten forbidden archives to recover the First Word. It combines a deterministic turn-based engine with animated CC0 pixel art, field-of-view exploration, equipment and inventory systems, consequential NPC encounters, procedural generation, audiovisual combat feedback, permadeath, and local scores.

[**Play on GitHub Pages**](https://fakejerell.github.io/Underlore/) · [Project history](docs/PROJECT-HISTORY.md) · [Architecture](docs/ARCHITECTURE.md) · [LLM development guide](docs/LLM-DEVELOPMENT-GUIDE.md) · [Asset licenses](ASSET-LICENSES.md)

## Why this project exists

Underlore did not begin as a polished game. It began as an incomplete seven-file JavaScript prototype: no webpage, no playable UI, a broken test command, thin content, and a syntax error. It became a game through six verified milestones and a recurring rule: **technically complete is not the same as fun, legible, or beautiful**.

The project progressed through a text prototype, a complete DOM interface, a CC0 sprite pass, a canvas renderer, a game-first UI redesign, and finally a coherent animated art system. The full inception-to-release record is in [PROJECT-HISTORY.md](docs/PROJECT-HISTORY.md).

## Highlights

- Turn-based 48×27 procedural dungeons with a 17×13 camera
- Ten themed floors and a complete win condition
- Seeded deterministic generation and combat
- Raycast field of view with visible, remembered, and hidden states
- 42 monsters and 64 base items with eight procedural affixes
- Weapons, armor, consumables, artifacts, drops, inventory, and equipment
- Five recurring NPC encounters with consequential choices
- Animated hero, enemies, features, loot, and combat effects
- Canvas lighting, fog, particles, shadows, damage numbers, and screen shake
- Procedural Web Audio effects with no downloaded audio dependency
- Keyboard, click-adjacent, and touch controls
- Permadeath and a local Hall of Lost Readers
- No runtime API, CDN, telemetry, account, build step, or network dependency

## Play locally

Requirements: **Node.js 18 or newer**. The release was verified on Node.js 22.

```bash
git clone https://github.com/fakejerell/Underlore.git
cd Underlore
npm start
```

Open <http://127.0.0.1:8765>.

There are no npm dependencies to install. `npm start` serves the repository through a small path-safe static server.

## Controls

| Action | Input |
|---|---|
| Move | `WASD` or arrow keys |
| Move one adjacent tile | Click that tile |
| Wait one turn | `.` |
| Fight | Walk into an enemy |
| Collect an item | Walk onto it |
| Use/equip an item | Open **Satchel** |
| Review combat | Open **Chronicle** |
| View stats | Open **Character** |

Every successful action advances the dungeon by one turn.

## Verify the release

```bash
npm test          # deterministic engine and content tests
npm run verify    # assets, HTTP shell, seeded construction, security negative control
npm run simulate  # 10,000 seeded balance runs
```

Current verified result:

- **8/8** deterministic tests pass
- **8/8** application verification checks pass
- **191** runtime sprite references resolve with zero missing files
- **10,000** balance runs complete
- **12.14%** simulated completion rate
- **1.02%** floor-one conditional death rate
- HTTP path-traversal negative control returns 404

See [TESTING.md](docs/TESTING.md) for methodology and limitations.

## Architecture at a glance

```text
keyboard / click / touch
          │
          ▼
       src/ui.js ───────────────► src/audio.js
          │
          ▼
     src/engine.js ◄──────────── src/ai.js
       │      │
       │      ├── src/mapgen.js
       │      ├── src/dice.js / src/rng.js
       │      └── src/data.js
       │
       ▼
   src/renderer.js ◄──────────── src/sprites.js
       │
       ▼
 HTML5 Canvas + local CC0 PNG assets
```

The engine is DOM-independent. Rendering, UI, audio, generation, content, and simulation are separate modules. Read [ARCHITECTURE.md](docs/ARCHITECTURE.md) for the detailed model.

## Repository map

| Path | Purpose |
|---|---|
| `src/engine.js` | Authoritative game state and turn resolution |
| `src/mapgen.js` | Seeded cave generation and connectivity |
| `src/renderer.js` | Canvas scene, animation, lighting, effects, and camera |
| `src/sprites.js` | Machine-checkable semantic sprite manifest |
| `src/ui.js` | Input, panels, onboarding, local scores, renderer orchestration |
| `src/audio.js` | Offline procedural Web Audio effects |
| `src/data.js` | Monsters, items, floors, NPCs, and prose content |
| `src/ai.js` | Monster behavior and simulation policy support |
| `test/` | Node deterministic test suite |
| `tools/verify.js` | Integration, asset, server, and security checks |
| `tools/simulate.js` | 10,000-seed balance harness |
| `assets/` | Vendored runtime art and exact provenance records |
| `docs/` | History, architecture, testing, and AI development guide |

## Art and licensing

The active visual system uses:

- **DungeonTileset II v1.7** by 0x72 — CC0 1.0
- **Simple Dungeon Crawler v1.1 effects** by o_lobster — CC0 1.0

Legacy Kenney Tiny Dungeon art is retained for provenance and rollback. Two downloaded sources with insufficient local provenance were deliberately rejected and are not in this repository. See [ASSET-LICENSES.md](ASSET-LICENSES.md) for source URLs, redistribution rights, commercial-use status, attribution text, and modification records.

The original Underlore source code is licensed under the [MIT License](LICENSE). Vendored art remains under the licenses recorded beside each asset collection.

## Developing with LLMs

This project was substantially developed through an AI-assisted workflow, but not by accepting a single model’s first output. The reliable pattern was:

1. Keep a deterministic, testable engine as the source of truth.
2. Give each agent a narrow artifact and explicit verification gate.
3. Inspect every claimed change in the real repository.
4. Run canonical tests after the final edit—not only before it.
5. Use browser evidence for presentation changes.
6. Treat model/provider failure as infrastructure failure, not proof that the task is impossible.
7. Let human taste reject technically correct but visually weak work.

The role-based model recommendations, observed failures, routing guidance, prompts, and verification loop are documented in [LLM-DEVELOPMENT-GUIDE.md](docs/LLM-DEVELOPMENT-GUIDE.md).

## Status and roadmap

Underlore v1 is a complete playable release. Potential future work includes authored room templates, boss-specific mechanics, richer NPC dialogue trees, positional ambient audio, swipe controls, color-vision modes, and tactical-path simulation. The historical roadmap and current classification are in [ROADMAP.md](ROADMAP.md).

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md). New art must include exact source and license evidence; assets with unclear or personal-use-only licenses will not be accepted.

## Credits

- Creative direction and project ownership: **Jerell / fakejerell**
- Engineering and documentation: developed interactively with **Hermes Agent by Nous Research**
- DungeonTileset II: **0x72**
- Simple Dungeon Crawler effects: **o_lobster**
- Tiny Dungeon legacy assets: **Kenney**

The crucial design contribution was persistent human direction: working software was repeatedly rejected until it also felt like a game.
