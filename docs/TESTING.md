# Testing and Verification

Underlore uses four complementary evidence layers. No single layer proves the whole release.

## 1. Deterministic core tests

```bash
npm test
```

This invokes Node’s built-in test runner over `test/*.test.js` and currently covers:

1. content threshold contracts;
2. deterministic bounded dice;
3. connectivity and stairs across generated maps;
4. deterministic replay;
5. inventory, equipment, and consumables;
6. NPC consequences;
7. permadeath command rejection;
8. the full-health healing-event regression.

Expected current result: **8 passing, 0 failing**.

## 2. Application verifier

```bash
npm run verify
```

`tools/verify.js` checks:

1. content inventory thresholds;
2. construction of 100 seeded games;
3. required browser files;
4. every path in the sprite manifest and minimum manifest breadth;
5. HTTP `/`;
6. HTTP `/src/ui.js`;
7. HTTP `/src/data.js`;
8. a path-traversal negative control expected to return 404.

The manifest check currently covers 191 runtime sprite references with zero missing files.

## 3. Balance simulation

```bash
npm run simulate
# equivalent to: node tools/simulate.js 10000
```

The current accepted 10,000-seed result is:

| Floor | Entered | Deaths | Conditional death |
|---:|---:|---:|---:|
| 1 | 10,000 | 102 | 1.02% |
| 2 | 9,898 | 159 | 1.61% |
| 3 | 9,739 | 221 | 2.27% |
| 4 | 9,518 | 376 | 3.95% |
| 5 | 9,142 | 856 | 9.36% |
| 6 | 8,286 | 2,680 | 32.34% |
| 7 | 5,606 | 945 | 16.86% |
| 8 | 4,661 | 1,189 | 25.51% |
| 9 | 3,472 | 1,206 | 34.74% |
| 10 | 2,266 | 1,052 | 46.43% |

Completions: **1,214 / 10,000 (12.14%)**.

### Limitation

The simulation is a statistical autoplay policy. It measures progression pressure and build effects but is not a full tile-by-tile tactical player. It cannot replace human playtesting.

## 4. Real-browser evidence

The published visual milestone was exercised through a real Chromium browser served from `http://127.0.0.1:8765`.

Observed evidence:

- internal canvas size: 816×624;
- 183 primary DungeonTileset II resources loaded;
- 10 combat-effect resources loaded;
- zero legacy Kenney runtime resources;
- zero failed resource requests;
- native 16×28 portrait dimensions;
- changing canvas pixel hashes over 350 ms, proving animation;
- 115,506 visible/nontrivial canvas pixels;
- populated `32/32 HP` and Archive 1 HUD;
- keyboard movement changed the turn/log state;
- overlay panels and click coordinate conversion worked;
- new-game lifecycle did not create duplicate animation loops.

### Visual-review limitation

The auxiliary screenshot-vision service timed out repeatedly. The project therefore does **not** claim automated aesthetic approval. Resource, pixel, geometry, DOM, and interaction evidence are recorded, while final aesthetic judgment remains human.

## Release checklist

Before publishing a change:

```bash
for file in src/*.js; do node --check "$file"; done
npm test
npm run verify
npm run simulate
git diff --check
git status --short
```

For presentation changes, also:

1. start the server;
2. load the app in a real browser;
3. confirm no failed resources;
4. move, fight, use an item, open/close panels, and start a new run;
5. verify animation changes rendered pixels;
6. inspect desktop and mobile layouts;
7. test reduced-motion behavior when animation is changed.

For asset changes:

1. verify the original source page;
2. record creator, URL, exact license, commercial use, redistribution, attribution, and modifications;
3. add local license/provenance records;
4. add paths to `src/sprites.js`;
5. run `npm run verify`.

## Negative controls

A useful test must fail when its protected behavior is broken. For difficult fixes:

1. run the new test against the fix;
2. temporarily revert the key fix line;
3. confirm the test fails for the expected reason;
4. restore the fix;
5. rerun the full canonical suite.

The HTTP verifier includes a permanent negative control for path traversal.

## CI

`.github/workflows/ci.yml` runs syntax checks, tests, verifier, and the 10,000-run simulation on clean GitHub-hosted Node environments. Local browser QA remains necessary for presentation changes.
