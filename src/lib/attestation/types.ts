import type { Attestation } from "../scoring/types";

/** An attestation with its issuer's Ed25519 signature over its canonical JSON. */
export interface SignedAttestation {
  attestation: Attestation;
  /** Issuer's Ed25519 public key, hex. */
  publicKey: string;
  /** Signature over `canonicalize(attestation)`, hex. */
  signature: string;
}

/**
 * A batch of signed attestations committed to Cardano. The root goes in the
 * anchoring transaction's metadata; the batch file is pinned to IPFS and its
 * master copy stays in the SoulNode database.
 */
export interface BatchAnchor {
  root: string;
  count: number;
  /** IPFS content identifier of the batch file. */
  cid: string;
  /** Hash of the Cardano transaction that carries the root. */
  txHash: string;
  network: "mainnet" | "preprod" | "preview";
}
