/**
 * Types for the SoulNode scoring model. See docs/spec.md for the full model.
 */

export const CATEGORIES = ["building", "community", "governance", "stewardship"] as const;
export type Category = (typeof CATEGORIES)[number];

/**
 * Who issued an attestation.
 * - `oracle`: SoulNode's own oracle, which reads verifiable public records
 *   (on-chain votes, merged pull requests). Rate limits are applied at issuance.
 * - `organisation`: an approved issuer such as a DAO, a stake pool or a project.
 * - `peer`: another verified soul giving kudos.
 */
export type IssuerKind = "oracle" | "organisation" | "peer";

export interface Issuer {
  id: string;
  kind: IssuerKind;
  /**
   * Issuer trust T in [0, 1]. Oracles are 1. Organisations take the value set
   * in the issuer registry. Peers are resolved with `peerTrust(giverSP)`.
   */
  trust: number;
}

export interface Attestation {
  id: string;
  /** Payment key hash (hex) of the soul the attestation is about. */
  subject: string;
  issuer: Issuer;
  category: Category;
  /** Short machine name of the activity, for example `pr.merged`. */
  kind: string;
  /** Base weight b of the activity, from the activity table. */
  base: number;
  /** ISO 8601 timestamp. */
  issuedAt: string;
}

/** The factors that produced one attestation's points, for receipts. */
export interface Contribution {
  attestation: Attestation;
  /** b * T, capped at 2 for peer kudos. */
  weighted: number;
  decay: number;
  repetition: number;
  points: number;
  /** True when the attestation was dropped by the yearly kudos budget. */
  overBudget: boolean;
}

export interface Score {
  subject: string;
  byCategory: Record<Category, number>;
  /** Categories with at least the breadth threshold of points. */
  breadth: number;
  breadthMultiplier: number;
  soulPoints: number;
  /** Personhood gate h: 1 for a verified soul, otherwise 0. */
  personhood: 0 | 1;
  votingWeight: number;
  contributions: Contribution[];
}
