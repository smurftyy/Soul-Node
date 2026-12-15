# Scoring specification

This document defines how SoulNode converts attestations into Soul Points and voting weight. The reference implementation is `src/lib/scoring/score.ts`; all parameters are in `src/lib/scoring/params.ts`.

## Inputs

An attestation records one activity by one subject (a soul) and is signed by one issuer. It carries a category, an activity kind, a base weight *b* and an issue time.

Categories: **building**, **community**, **governance** and **stewardship**.

Issuers are of three kinds:

| Kind | Description | Trust *T* |
| --- | --- | --- |
| Oracle | SoulNode's oracle, reading public records such as on-chain votes and merged pull requests. | 1 |
| Organisation | An approved issuer such as a DAO, project or stake pool. | Set in the issuer registry, between 0 and 1. |
| Peer | A verified soul giving kudos. | min(1, giver's Soul Points / 100) |

## Points per attestation

For each attestation:

```
p = b × T × D × ρ
```

**Decay.** D = 2^(−age / H), where age is measured in months of 365.2425 / 12 days and H is the category half-life:

| Category | Half-life (months) |
| --- | --- |
| Governance | 12 |
| Community | 12 |
| Stewardship | 18 |
| Building | 24 |

**Repetition.** For organisation and peer issuers, ρ = 0.5^(k−1), where k counts this attestation and the earlier attestations from the same issuer to the same subject within the preceding 90 days. Oracle attestations have ρ = 1; the oracle applies per-period limits at issuance instead.

**Kudos limits.** The product b × T of a peer kudos is capped at 2. A giver may issue at most 20 kudos in any rolling 365-day period; later kudos score zero.

## Soul Points

Let R_c be the sum of points in category c, and n the number of categories with R_c ≥ 10 (with n taken as at least 1).

```
SP = (Σ R_c) × (1 + 0.1 × (n − 1))
```

## Voting weight

```
V = h × √SP
```

h is the personhood gate: 1 for a soul vouched for by three verified souls (or holding an accepted external credential), and 0 otherwise. A soul without personhood still accumulates points but carries no voting weight.

## Worked examples

These are reproduced exactly by `src/lib/scoring/score.test.ts`.

| Profile | Activity | SP | V |
| --- | --- | --- | --- |
| Builder | 12 merged pull requests (b 3, oracle, 6 months); 2 workshops from one organisation (b 6, T 0.8, 4 months, second at ρ 0.5); 6 kudos from different peers (b 2, T 0.6, 3 months); 1 Catalyst vote (b 2, 6 months) | 47.8 | 6.91 |
| DRep | 20 votes (b 3, oracle, 6 months); 1 governance action (b 15, T 0.9, 8 months) | 50.9 | 7.14 |
| Large holder who only delegates | 1 delegation (b 1, 6 months); 1 Catalyst vote (b 2, 6 months) | 2.1 | 1.46 |

The builder reaches the breadth threshold in building (30.3) and community (11.8), so n = 2 and the multiplier is 1.1.

## Interface reference

The soul seal draws each category as one quarter ring, full at 40 points.
