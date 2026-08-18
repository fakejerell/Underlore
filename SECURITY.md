# Security Policy

## Supported version

Security fixes target the current `main` branch and latest release.

## Reporting

Please report vulnerabilities privately through GitHub’s **Security → Report a vulnerability** interface when available. Do not include secrets, exploit details, or private user data in a public issue.

If private reporting is unavailable, open a minimal public issue asking the maintainer to enable a private channel without publishing the exploit.

## Security model

Underlore is a local static browser game:

- no account system;
- no backend database;
- no runtime API calls;
- no telemetry or analytics;
- no remote scripts, fonts, images, or audio;
- only local score/onboarding state in `localStorage`;
- no npm runtime dependencies.

The included Node server is intended for local static serving. It resolves requests beneath the repository root and is tested with a path-traversal negative control.

## In scope

- path traversal or unintended file disclosure in `server.js`;
- script injection through game-controlled data or local score handling;
- unsafe future asset/import parsers;
- supply-chain additions;
- GitHub Actions permission or publishing errors;
- accidental committed credentials or private data.

## Out of scope

- cheating or editing local scores;
- modifying files in a local clone;
- denial of service against a user’s own local server;
- vulnerabilities requiring a deliberately modified browser/runtime;
- issues in third-party browsers or operating systems.

## Maintainer checklist

- Run `npm test` and `npm run verify`.
- Keep workflow permissions minimal.
- Scan the working tree and Git history for credentials before releases.
- Do not add remote runtime dependencies without explicit review.
- Record exact licenses and provenance for assets.
