# SoulNode

SoulNode is a Cardano-based trust layer that uses attestations to verify actions and Soul Points to measure user reputation. Together, they create a framework for socially impactful governance where active participants, not only large stakers, shape the ecosystem.

- **Attestations:** proof of engagement, tied to wallet actions.
- **Soul Points:** a non-monetary, NFT-based incentive system representing reputation.
- **Trust layer:** endorsed by attestations, secured by Cardano, transparent by design.
- **Governance model:** attestations (engagement) plus Soul Points (reputation) form a decentralized governance framework.

The aim is that every participant, whether developer, staker or user, can gain influence through engagement with the ecosystem rather than through the size of their holdings.

## Project status

SoulNode is currently a **front-end prototype**.

- Wallet connection works through Mesh SDK (Eternl only), including address and ADA balance.
- All other data on screen (attestations, Soul Points, profiles, search results, social connections) is sample data defined in the components.
- The wallet page creates a simulated attestation ten seconds after connecting. Attestations are held in memory and are lost on page refresh.
- Profile saving and image upload are not implemented.
- There is no backend, database or chain indexer.
- `aiken/TransactionValidator.aiken` is a pseudocode outline of the attestation fields. It is not valid Aiken and is not compiled.

## Tech stack

- **Framework:** Next.js 15 (App Router), React 18, TypeScript
- **Styling:** Tailwind CSS 3
- **Cardano wallet:** Mesh SDK (`@meshsdk/core`, `@meshsdk/react`)
- **Animation:** Framer Motion, canvas particle effects

## Getting started

Requires Node.js 18.18 or later.

```bash
npm ci
npm run dev      # development server with Turbopack
npm run build    # production build (includes lint and type checks)
npm run start    # serve the production build
```

## Project structure

```text
app/
├── page.tsx              # Landing page
├── layout.tsx            # Root layout
├── components/           # Landing sections, navbar, wallet status, attestation cards
├── context/              # AttestationContext (in-memory attestation store)
├── wallet-connect/       # Cardano wallet connection
├── attestations/         # On-chain activity feed (sample data)
├── attestations-feed/    # Attestations from the in-memory store
├── soul-points/          # Soul Points overview (sample data)
├── portfolio-setup/      # Profile form (save not implemented)
├── portfolio-view/       # Profile view (sample data)
├── social-connect/       # Social connections (sample data)
├── search-discover/      # User search (sample data)
└── settings/             # Settings form
components/ui/            # Shared UI primitives
aiken/                    # Validator outline (pseudocode)
```

## How it is intended to work

1. **Connect wallet:** users onboard with a Cardano wallet.
2. **Set up profile:** identity creation anchors all activity.
3. **Engage:** actions such as staking, minting or governance votes trigger attestations.
4. **Attestation cards:** generated as proof, containing wallet and activity metadata.
5. **Soul Points:** issued as reputation rewards and shown on attestation cards.
6. **Track growth:** users view accumulated points and attestations over time.
7. **Governance participation:** reputation and engagement, not only financial stake, define influence.

## Development roadmap

**Phase 1: Development and testing**
- Define the attestation schema, issuer model and Soul Points formula
- Core UI/UX flow with attestation cards
- Wallet connection

**Phase 2: Beta and testnet**
- Implement and deploy Aiken validators on Cardano testnet
- Backend and chain indexing for attestation triggers
- Feedback and refinement cycle

**Phase 3: Social awareness and adoption**
- Community onboarding
- Mobile and desktop formats
- Governance model testing with live users

**Phase 4: Production and scale**
- Launch on Cardano mainnet
- Expand features beyond the MVP
- Developer integrations and extended governance modules

## Design notes

- Backend is expected to use Supabase or Firebase.
- The smart contract layer is planned in Aiken.
- Identity tokens are planned around the CIP-68 metadata standard.
- Wallet authentication is planned through Mesh (CIP-30 wallets).
- Presentation: https://gamma.app/docs/SoulNode-bw3eywget3am540

## Contributing

SoulNode is open to developers, designers and researchers who want to help shape this governance framework:

- **Smart contracts:** design and implement the Aiken validators.
- **Front end:** strengthen the Next.js and Mesh integration.
- **Research:** governance modelling and sybil resistance.

To get involved, contact [@smurftyy](https://github.com/smurftyy) on GitHub.

## License

MIT.

## Acknowledgements

- Mesh.js and the Cardano developer community
- Gimbalabs Africa initiative
- Tailwind Labs
- Next.js
