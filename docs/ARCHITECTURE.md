# Architecture

Underlore is designed as a deterministic game core surrounded by replaceable adapters. The browser UI is not the game state, the renderer does not decide rules, and the balance simulator does not need a browser.

## System diagram

```text
┌──────────────────────────────────────────────────────────────┐
│ Browser shell                                                │
│ index.html + src/styles.css                                  │
└──────────────────────────────┬───────────────────────────────┘
                               │ events / state projection
                               ▼
┌──────────────────────────────────────────────────────────────┐
│ UI controller — src/ui.js                                    │
│ keyboard, click, touch, drawers, onboarding, local scores    │
└───────────────┬───────────────────────────┬──────────────────┘
                │ commands                  │ sound cues
                ▼                           ▼
┌─────────────────────────────┐  ┌─────────────────────────────┐
│ Game — src/engine.js        │  │ Audio — src/audio.js        │
│ authoritative turn state    │  │ procedural Web Audio        │
└───────┬───────────┬─────────┘  └─────────────────────────────┘
        │           │
        │           ├──────────────► src/ai.js
        │           ├──────────────► src/mapgen.js
        │           ├──────────────► src/dice.js / src/rng.js
        │           └──────────────► src/data.js
        │ state snapshot
        ▼
┌─────────────────────────────┐
│ Canvas — src/renderer.js    │◄──── src/sprites.js
│ camera, layers, light, FX   │      semantic asset manifest
└─────────────────────────────┘
```

## Runtime lifecycle

1. `index.html` loads `src/ui.js` as an ES module.
2. `ui.js` creates a seeded `Game` and a `CanvasRenderer`.
3. The renderer preloads every path exported by `allSpritePaths()`.
4. `requestAnimationFrame` redraws presentation frames while the game is active.
5. Keyboard, click, or touch input is translated into one game command.
6. `Game.command()` resolves movement, combat, pickup/interaction, monster AI, events, FOV, and terminal states.
7. The renderer receives the result plus a pre-turn snapshot, enabling effects at the correct world tile.
8. UI panels project the latest authoritative state; audio receives only semantic cues.

## Module responsibilities

### `src/engine.js`

Owns authoritative state:

- seed, turn, depth, score, and run status;
- player, monsters, items, NPC, map, flags, explored/visible cells;
- command validation and turn ordering;
- combat, drops, pickups, item use, NPC consequences, descent, random events, victory, and permadeath.

The engine does not query the DOM or draw anything. This allows deterministic Node tests and simulations.

### `src/rng.js`

Provides deterministic pseudorandom values and stable string hashing. Every generated run can be recreated from its seed.

### `src/dice.js`

Encapsulates bounded dice parsing/rolling and keeps combat randomness explicit.

### `src/mapgen.js`

Generates a 48×27 cellular cave, identifies connected regions, retains a playable region, and selects start/stairs positions. Tests generate many maps and assert connectivity/reachability properties.

### `src/data.js`

Holds declarative content:

- monster definitions;
- item definitions and affixes;
- floor names, descriptions, and lore;
- NPC prompts, choices, effects, and outcomes;
- flavor/event lines.

Adding content should generally not require changing engine control flow.

### `src/ai.js`

Contains monster movement/behavior helpers and supports non-browser policy logic. AI operates on game state rather than canvas coordinates.

### `src/ui.js`

Is the browser adapter:

- translates user input to engine commands;
- updates DOM panels and dialogs;
- maps canvas clicks back to adjacent world cells;
- stores and renders local high scores;
- triggers semantic audio and renderer effects;
- ensures only one animation loop is created across new games.

It should not implement game rules.

### `src/sprites.js`

Maps semantic concepts to local asset paths:

- floor and wall variants;
- hero idle/run frames;
- depth-tiered monster families;
- NPC families;
- item categories;
- stairs/features/props;
- slash, hit, explosion, and death effects.

`allSpritePaths()` flattens the manifest for preload and verification. `npm run verify` fails if any referenced file is absent or the active set drops below the expected breadth.

### `src/renderer.js`

Draws a presentation frame in ordered layers:

1. base terrain;
2. wall edges and environmental props;
3. world features and items;
4. depth-sorted actors;
5. health bars and selection indicators;
6. fog-of-war and radial lighting;
7. particles, damage numbers, slash/hit/death effects;
8. screen shake and camera transform.

Sprites retain their natural aspect ratio and are bottom-anchored to the tile. This matters because actors are taller than 16×16 terrain.

The renderer never mutates authoritative game rules.

### `src/audio.js`

Builds short effects through the Web Audio API. It avoids runtime files, remote calls, and third-party libraries. Audio starts only after user interaction due to browser autoplay rules.

### `server.js`

A minimal static HTTP server for local development. It normalizes requested paths and constrains resolution to the repository root. The verifier includes a path-traversal negative control.

## Determinism boundary

Game outcomes are deterministic for a seed and command sequence. Presentation time is intentionally nondeterministic:

- animation phase;
- particles;
- camera interpolation;
- decorative bobbing;
- audio oscillator timing.

These effects must never feed values back into `Game`.

## Data flow for combat feedback

```text
pre-turn monster snapshot
          │
command ──┼──► Game.command()
          │          │
          │          └── result + mutated authoritative state
          │
          └─────────────► renderer.notifyAction(result, before)
                                  │
                                  ├── locate affected world cell
                                  ├── queue slash/hit/death frames
                                  ├── queue particles and damage number
                                  └── set bounded screen shake
```

Keeping the snapshot outside the engine avoids adding presentation objects to deterministic state.

## Offline and security properties

- No npm runtime dependencies.
- No remote fonts, images, scripts, APIs, analytics, or telemetry.
- No user accounts or server-side save data.
- `localStorage` contains only the local score table and onboarding flag.
- Static assets are vendored with provenance.
- The local server rejects paths outside its root.
- GitHub Pages can host the same static tree without a backend.

## Extension points

### Add a monster

1. Add its rules definition to `src/data.js`.
2. Assign or add a sprite family in `src/sprites.js`.
3. Ensure all art has approved provenance.
4. Run tests, verifier, simulation, and a browser check.

### Add an item

1. Add declarative stats/description to `src/data.js`.
2. Map its category or a specialized icon in `src/sprites.js`/`src/ui.js`.
3. Add a focused test if behavior differs from existing categories.

### Add a floor

The current game contract is ten floors. Extending it requires coordinated changes to content, engine victory conditions, UI depth tracking, simulator expectations, and balance gates.

### Replace the renderer

Because `Game` is DOM-independent, another renderer can consume the same state and commands. Preserve the rule that visual time never mutates deterministic state.

### Introduce Tiled-authored rooms

A future Tiled pipeline should export static JSON room templates at development time. Runtime should remain local and dependency-free. Map generation can compose templates while preserving connectivity and seeded selection.

## Architectural constraints

1. The game must remain playable offline after cloning.
2. New runtime dependencies require a concrete benefit and license review.
3. Game rules belong in the engine, not UI event handlers or renderer code.
4. Sprite paths must go through the manifest and verifier.
5. Every stochastic rule must use the seeded RNG.
6. New presentation effects must respect reduced-motion preferences where practical.
7. Security checks and deterministic tests must remain fast enough for every commit.
