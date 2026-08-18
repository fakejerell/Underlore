# Contributing to Underlore

Thank you for helping improve the archive.

## Setup

```bash
git clone https://github.com/fakejerell/Underlore.git
cd Underlore
npm test
npm run verify
npm start
```

No dependency installation is required.

## Design constraints

- Preserve deterministic behavior for a seed and command sequence.
- Keep game rules out of `src/ui.js` and `src/renderer.js`.
- Use the seeded RNG for gameplay randomness.
- Keep runtime operation offline: no CDN, remote font, API, telemetry, or analytics.
- Avoid npm dependencies unless their benefit clearly outweighs the zero-dependency architecture.
- Preserve keyboard, click-adjacent, and touch controls.
- Respect `prefers-reduced-motion` and maintain readable contrast.
- Do not rewrite unrelated files as part of a focused change.

## Asset policy

Every new asset must include:

1. creator/author;
2. original source URL;
3. exact license name and version;
4. commercial-use status;
5. redistribution status;
6. required attribution text;
7. modification record;
8. a local copy of the license or source evidence when redistribution permits it.

Personal-use-only, noncommercial-only, unclear, AI-generated-with-unknown-rights, or missing-license assets will not be accepted.

Add runtime sprite paths to `src/sprites.js`; `npm run verify` must resolve every reference.

## Tests required

Before opening a pull request:

```bash
for file in src/*.js; do node --check "$file"; done
npm test
npm run verify
npm run simulate
git diff --check
```

Behavior changes require focused tests. Visual changes require real-browser interaction evidence and a screenshot or recording when practical.

## Pull request description

Include:

- problem and intended player outcome;
- files/modules changed;
- deterministic-state impact;
- test and verifier output;
- balance impact, if any;
- browser evidence for presentation changes;
- exact asset provenance for new art/audio;
- limitations or unverified areas.

## Commit style

Prefer small verified milestones:

```text
feat: add floor-five boss telegraph
fix: prevent duplicate animation loops
refactor: isolate map template selection
 docs: explain deterministic rendering boundary
```

## AI-assisted contributions

AI use is welcome, but the contributor remains responsible for every line and asset. Do not submit model self-reports as evidence. Inspect the diff, run the canonical commands after the final edit, and disclose material AI assistance in the pull request.
