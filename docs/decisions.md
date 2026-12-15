# Design decisions for version 2

Recorded 15 December 2026.

| # | Topic | Decision |
| --- | --- | --- |
| 1 | Personhood | Vouching by three verified souls, who lose points if the vouchee is later shown to be a duplicate. An external credential may be accepted as an optional alternative. |
| 2 | Storage | Attestations are signed off-chain. Batches are anchored by Merkle root in Cardano transaction metadata, paid by the issuer. Batch files are pinned to IPFS; the master copy is held in the SoulNode database. |
| 3 | Issuers at launch | The SoulNode oracle and a small invited set of organisations. |
| 4 | Governance | Two-chamber polls (Soul Points and ADA stake) first. Registration of a SoulNode DRep is deferred. |
| 5 | Mint cost | Each user pays the network fee and minimum ADA deposit for their own soul. The deposit is recovered on burn. |
| 6 | Appearance | Light theme by default, with a dark theme on request. Near-monochrome palette with one blue accent; Geist and Geist Mono. |
| 7 | Stack | Next.js 16, Mesh SDK 2.0.1 and Aiken (Plutus V3). |
| 8 | Chain data | Koios, replacing Blockfrost, which is closing. Demeter through UTxORPC is the fallback. |

## Known limitations

- The minting policy does not prevent a second soul being minted for the same key; the indexer treats a key as holding at most one soul. A one-shot policy per soul is the alternative if this proves insufficient.
- Soul tokens are locked at a script address and are therefore not visible in a holder's wallet as a native asset. The interface reads them by owner key hash.
