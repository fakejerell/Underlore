# LLM Development Guide for Underlore

This guide answers two different questions:

1. **Which LLM should maintain or expand Underlore?**
2. **How should that model be used so its changes are trustworthy?**

The second question matters more. Underlore’s history shows that a capable model without repository inspection, deterministic tests, browser evidence, and human visual judgment can still produce a flat or broken game.

> **Dated guidance:** 2026-08-18. Model catalogs, aliases, prices, context limits, and availability change quickly. Verify the current provider documentation before pinning a model.

## Short answer

Use the **strongest current coding/reasoning model you can reliably access** as the primary implementer, then surround it with deterministic tooling.

For this repository, the maintainer’s current preference is:

1. **GPT 5.6 SOL-class model** for primary architecture, difficult implementation, debugging, and final integration—based on the maintainer’s own quality benchmark.
2. A **fast, reliable router model** for bounded repetitive work such as manifest edits, content drafts, and documentation transforms.
3. A separate **review pass**—ideally a different strong model—for security, regression, licensing, and architecture critique.
4. Real Node tests, the verifier, 10,000-run simulation, and browser checks as final authority.

“GPT 5.6 SOL” is recorded here as the maintainer’s preferred benchmark name. Because third-party router labels can differ from official provider names, confirm the exact model identity and current availability in the provider’s catalog before automating it.

## Role-based model selection

Do not ask one model invocation to be architect, implementer, visual critic, security reviewer, and release manager at once.

| Role | Model characteristics needed | Underlore examples |
|---|---|---|
| Lead architect | Strong long-context reasoning, codebase navigation, constraint tracking | Renderer boundary, deterministic engine, asset pipeline |
| Implementer | High code correctness, tool use, iterative debugging | Combat features, map rules, UI interactions |
| Visual/UI specialist | Frontend fluency, ability to reason from screenshots and browser state | Canvas composition, HUD hierarchy, responsive layout |
| Content designer | Consistent prose and structured generation | Floor lore, monsters, items, NPC choices |
| Reviewer | Skepticism, diff reading, security awareness | Path handling, state bugs, dead code, license omissions |
| Mechanical worker | Low cost, speed, strict instruction following | Renames, manifests, tables, repetitive tests |

A cheaper model is appropriate when the task is bounded and mechanically verifiable. Use the strongest model where mistakes alter architecture, game-state invariants, licensing, or security.

## Recommended stack

### Tier A: primary engineering

Choose the best currently available model in one of the major coding-capable families:

- OpenAI model catalog: <https://platform.openai.com/docs/models>
- Anthropic model overview: <https://docs.anthropic.com/en/docs/about-claude/models/overview>
- Google Gemini model catalog: <https://ai.google.dev/gemini-api/docs/models>

Select based on a local acceptance test, not marketing claims. Give candidate models the same real Underlore task in separate branches and compare:

- test pass rate;
- unnecessary churn;
- architectural compliance;
- browser defects;
- number of correction rounds;
- time and token cost;
- honesty about failures.

### Tier B: independent review

Use a different model/provider from the implementer when possible. Model diversity is valuable because identical training and prompting can reproduce the same blind spot. The reviewer should receive:

- the task brief;
- the diff;
- architecture constraints;
- test output;
- known limitations;
- no instruction to be agreeable.

### Tier C: fast bounded assistance

Use a lower-latency model for tasks with a crisp schema and cheap verification:

- generate item records matching an exact shape;
- classify asset filenames;
- summarize test logs;
- update a checklist;
- produce first-draft prose that a stronger model or human reviews.

Never let a fast model silently make broad repository edits just because it is inexpensive.

## What actually happened on this project

### Successful pattern

The reliable work was direct, sequential, and evidence-driven:

1. inspect current files;
2. make one coherent milestone;
3. run syntax checks and canonical tests;
4. run the integration verifier;
5. exercise the browser;
6. inspect Git state;
7. commit only verified work.

This produced six small historical milestones rather than one opaque mega-change.

### Failed pattern

Parallel specialist delegation was attempted, but the configured router could not sustain concurrent heavy sessions. Symptoms included:

- repeated HTTP 502 responses;
- stale-provider aborts;
- empty model responses;
- children exiting after only a few calls;
- no commits despite “in progress” status.

External coding CLIs were also unavailable in that environment: one required login, one had revoked authorization, and one route failed.

The correct response was to stop claiming a fleet was working and continue sequentially. For this router, concurrent heavy delegation should remain **one child at a time** unless capacity is independently retested.

## Model evaluation protocol for this repo

Before adopting a new “best” model, run this protocol.

### 1. Pin the same base commit

Create one branch per candidate from the same commit. Do not compare models that saw different repository states.

### 2. Give the same bounded task

Example:

> Add a distinct floor-five boss mechanic without changing deterministic replay for unrelated seeds. Include tests, simulator impact, documentation, and browser feedback. Preserve offline operation and current license constraints.

### 3. Require artifacts

The model must produce actual files and command output—not a plan or self-report.

### 4. Score with objective gates

```bash
npm test
npm run verify
npm run simulate
```

Also review:

- `git diff --stat` and full diff;
- browser behavior;
- deterministic replay;
- asset provenance;
- accessibility/reduced-motion behavior;
- whether unrelated files were rewritten.

### 5. Add a negative control

Deliberately break the claimed fix or revert its key line and confirm the new test fails. This proves the test detects the behavior rather than merely passing nearby.

### 6. Score subjective quality separately

Human review should rate:

- game feel;
- visual hierarchy;
- clarity;
- thematic consistency;
- whether the change looks authored rather than merely generated.

Do not hide subjective judgment inside a benchmark number.

## Prompt template: implementation

```text
You are modifying Underlore, a deterministic zero-dependency browser roguelike.

Goal:
[one bounded outcome]

Repository constraints:
- Game rules stay in src/engine.js or declarative src/data.js.
- Renderer/UI must not mutate deterministic state.
- All randomness uses the seeded RNG.
- No runtime CDN, API, font, analytics, or npm dependency.
- New art requires exact source/license records and sprite-manifest coverage.
- Preserve keyboard, click-adjacent, touch, and reduced-motion behavior.

Required process:
1. Inspect the relevant files before editing.
2. Add or update a test before claiming success.
3. Implement the smallest coherent change.
4. Run npm test, npm run verify, and any relevant browser check.
5. Report exact files changed and real command output.
6. Do not claim visual approval if screenshot/vision inspection failed.
```

## Prompt template: reviewer

```text
Review this Underlore diff as a skeptical independent maintainer.

Prioritize:
1. deterministic-state violations;
2. gameplay regressions and untested branches;
3. renderer/UI coupling;
4. path and browser security;
5. asset licensing/provenance;
6. offline-operation regressions;
7. accessibility and mobile input;
8. needless complexity or dead code.

Do not summarize the change first. List findings by severity with file/line evidence.
If no defect is found, state which commands and paths you actually inspected.
```

## Prompt template: content generation

```text
Generate [N] Underlore content records matching this exact schema: [...].
Maintain the literary subterranean-library tone without repeating existing names.
Respect current power bounds shown in src/data.js.
Return JSON only. Do not invent sprite or license paths.
```

Validate generated records in code before committing them.

## Tooling recommendations

### Coding agent

Use an agent that can:

- inspect the repository;
- edit files directly;
- run Node commands;
- operate Git safely;
- exercise a real browser;
- preserve a transcript or diff.

Hermes Agent, Claude Code, Codex, or OpenCode can fit this role when correctly authenticated and pointed at a reliable model. Tool availability is not enough; verify login, router health, and final artifacts.

### Game/editor workflow

- **Tiled** for future authored room templates: <https://www.mapeditor.org/>
- **LibreSprite/Aseprite-class editor** for pixel-frame inspection and animation work
- Native browser Canvas/Web Audio for the current zero-dependency runtime
- Node’s built-in test runner for deterministic tests
- GitHub Actions for clean-environment verification

A future migration to Phaser should be justified by features the current renderer cannot support cleanly; adding a framework solely because it is common would weaken the zero-dependency advantage.

## Cost and reliability strategy

1. Use a strong model to define boundaries and acceptance criteria.
2. Delegate only independent, bounded work.
3. Keep concurrency within actual provider capacity.
4. Configure fallbacks before long jobs, not after failure.
5. Pin model/provider identifiers in scheduled or autonomous jobs.
6. Save intermediate work in Git so provider failure does not erase progress.
7. Stop and switch routes after repeated transport errors; do not burn time retrying a dead endpoint.
8. Prefer a slower model that completes and verifies over a faster model that repeatedly stalls.

## Guardrails for AI-generated game work

### Never accept self-reported completion

A model saying “tests pass” is not evidence. Execute the canonical command after the final file change.

### Keep licensing outside model memory

Models can misremember licenses. Retrieve the official page or included license, store provenance in the repo, and reject ambiguity.

### Use field-level parity checks

When logic exists in more than one language or runtime, compare identical inputs field by field. Top-level “success” can hide drift.

### Watch for detect-only fixes

An agent may add a warning that describes a defect without applying the correction. Verify state mutation, not just issue reporting.

### Preserve human veto power

Underlore’s largest quality jump occurred when the human rejected a technically functional design. Models optimize stated criteria; human taste often notices that the criteria were incomplete.

## External benchmark caution

Public coding benchmarks such as SWE-bench (<https://www.swebench.com/>) can help shortlist models, but they do not measure Underlore’s full task:

- browser game feel;
- visual hierarchy;
- asset-license diligence;
- seeded simulation design;
- maintaining a tiny dependency-free architecture;
- responding well to aesthetic rejection.

Use benchmarks as one signal, then run the repository-specific protocol above.

## Final recommendation

For the maintainer today:

- Use the maintainer-preferred **GPT 5.6 SOL-class route** for high-risk implementation when it is available and stable.
- Keep at least one strong provider from a different family as a review/fallback route.
- Use fast models only for schema-bounded work.
- Run agents sequentially on the current custom router unless a concurrency probe proves more capacity.
- Let `npm test`, `npm run verify`, `npm run simulate`, browser evidence, license records, and human playtesting—not model reputation—decide whether a change ships.
