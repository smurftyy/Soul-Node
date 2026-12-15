# SoulNode

SoulNode is a participation-based reputation layer for Cardano. Verified activity, such as governance votes, merged pull requests, workshops and stake pool operation, is recorded as signed attestations. Attestations are converted into Soul Points, and Soul Points determine voting weight in community polls. Influence therefore follows participation rather than the size of a holding.

This branch (`v2`) is a ground-up rebuild. The original prototype remains on `main`.

## Status

Version 2 is at the scaffold stage.

| Component | State |
| --- | --- |
| Scoring model (`src/lib/scoring`) | Implemented and tested against the worked examples in `docs/spec.md`. |
| Attestation hashing and Merkle proofs (`src/lib/attestation`) | Implemented and tested. Shares a test vector with the on-chain library. |
| Soul token validators (`contracts/`) | Implemented in Aiken with unit tests. Not yet deployed to any network. |
| Web application (`src/app`) | Profile, explorer and onboarding screens render sample data computed by the real scorer. Polls and the issuer console are placeholders. |
| Indexer, issuer signing and batch anchoring | Not started. |

## Design summary

- **Attestations** are signed off-chain by issuers and collected into batches. Each batch's Merkle root is written to Cardano transaction metadata by the issuer, and the batch file is pinned to IPFS.
- **Soul Points** are computed off-chain from attestations. Points decay with a per-category half-life, repeated attestations from one issuer are discounted, and activity across several categories earns a breadth bonus. See `docs/spec.md`.
- **Voting weight** is the square root of Soul Points and applies only to souls that have passed the personhood check (three vouches from verified souls).
- **The soul token** is a CIP-68 pair (reference token, label 100, and user token, label 222) locked at a validator that permits only a return to the same owner or a burn. It cannot be transferred. Each user pays the fee and minimum ADA deposit for their own mint.
- **Polls** are tallied in two chambers, by Soul Points and by ADA stake, and both results are published.

Decisions taken for this version are recorded in `docs/decisions.md`.

## Technology

| Area | Choice | Version |
| --- | --- | --- |
| Web framework | Next.js (App Router), React | 16.5.1, 19.3.1 |
| Cardano library | Mesh SDK (`@meshsdk/core`) | 2.0.1 |
| Chain data | Koios, via Mesh `KoiosProvider` | API key required |
| Smart contracts | Aiken, Plutus V3, stdlib | 1.1.24, v3.1.0 |
| Hashing | `@noble/hashes` (BLAKE2b-256) | 2.5.0 |
| Tests | Vitest | 5.1.2 |
| Typeface | Geist and Geist Mono | 1.10.0 |

Blockfrost is not used: it closes its preprod network on 30 December 2026 and mainnet on 31 January 2027.

## Getting started

Requires Node.js 20.9 or later.

```bash
cp .env.example .env.local   # add a Koios API key when chain reads are needed
npm ci
npm run dev
```

| Command | Purpose |
| --- | --- |
| `npm run build` | Production build, including type checks. |
| `npm test` | Unit tests for the scorer and Merkle library. |
| `npm run typecheck` | TypeScript only. |
| `npm run test:contracts` | Aiken unit tests (requires the Aiken CLI, v1.1.24). |
| `npm run build:contracts` | Compiles the validators to `contracts/plutus.json`. |

The Aiken CLI can be run without a global install as `npx @aiken-lang/aiken@1.1.24`.

## Repository layout

```
contracts/            Aiken project: soul token validators and Merkle helpers
docs/                 Scoring specification and design decisions
src/app/              Next.js routes
src/components/       Interface components, including the soul seal
src/fixtures/         Sample souls used until the indexer is available
src/lib/scoring/      Scoring model
src/lib/attestation/  Canonical JSON, Merkle trees and attestation types
src/lib/chain/        Koios provider configuration
```

## Licence

Apache-2.0.
