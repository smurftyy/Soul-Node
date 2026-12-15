/**
 * Sample souls for the interface while the indexer is being built. Every
 * number on a sample page is computed by the real scorer from these lists.
 */
import { DAYS_PER_MONTH } from "@/lib/scoring/params";
import { score } from "@/lib/scoring/score";
import type { Attestation, Category, Issuer, Score } from "@/lib/scoring/types";

export const SAMPLE_NOW = new Date("2026-12-15T00:00:00Z");

const oracle: Issuer = { id: "soulnode-oracle", kind: "oracle", trust: 1 };

export interface IssuerProfile {
  id: string;
  name: string;
}

export const ISSUERS: Record<string, IssuerProfile> = {
  "soulnode-oracle": { id: "soulnode-oracle", name: "SoulNode oracle" },
  "lagos-builders": { id: "lagos-builders", name: "Lagos Builders Guild" },
  intersect: { id: "intersect", name: "Governance working group" },
  "ade-pool": { id: "ade-pool", name: "ADE stake pool" },
};

export const ACTIVITY_LABELS: Record<string, string> = {
  "pr.merged": "Pull request merged",
  "workshop.hosted": "Hosted a workshop",
  kudos: "Kudos from a verified soul",
  "catalyst.vote": "Voted in a Catalyst fund",
  "drep.vote": "Voted on a governance action as a DRep",
  "gov.action": "Authored a governance action",
  "pool.uptime": "Kept a stake pool producing blocks",
  "delegated": "Delegated voting power",
};

export interface SampleSoul {
  handle: string;
  subject: string;
  note: string;
  attestations: Attestation[];
}

function build(handle: string, note: string, rows: [Issuer, Category, number, number, string, number?][]): SampleSoul {
  const subject = handle;
  const attestations: Attestation[] = [];
  let i = 0;
  for (const [issuer, category, base, monthsAgo, kind, count = 1] of rows) {
    for (let c = 0; c < count; c++) {
      const issuedAt = new Date(SAMPLE_NOW.getTime() - (monthsAgo * DAYS_PER_MONTH + c * 0.01) * 86_400_000).toISOString();
      attestations.push({ id: `${handle}-${++i}`, subject, issuer, category, kind, base, issuedAt });
    }
  }
  return { handle, subject, note, attestations };
}

const guild: Issuer = { id: "lagos-builders", kind: "organisation", trust: 0.8 };
const wg: Issuer = { id: "intersect", kind: "organisation", trust: 0.9 };
const pool: Issuer = { id: "ade-pool", kind: "organisation", trust: 0.7 };
const peer = (n: number): Issuer => ({ id: `peer-${n}`, kind: "peer", trust: 0.6 });

export const SAMPLE_SOULS: SampleSoul[] = [
  build("kemi.ada", "Builds open-source tooling and runs workshops.", [
    [oracle, "building", 3, 6, "pr.merged", 12],
    [guild, "community", 6, 4, "workshop.hosted", 2],
    ...[0, 1, 2, 3, 4, 5].map((n): [Issuer, Category, number, number, string] => [peer(n), "community", 2, 3, "kudos"]),
    [oracle, "governance", 2, 6, "catalyst.vote"],
  ]),
  build("ifeoma.dao", "A DRep who votes on nearly every action.", [
    [oracle, "governance", 3, 6, "drep.vote", 20],
    [wg, "governance", 15, 8, "gov.action"],
  ]),
  build("adeola.pool", "Runs a stake pool and mentors new operators.", [
    [pool, "stewardship", 8, 2, "pool.uptime"],
    [pool, "stewardship", 8, 5, "pool.uptime"],
    [pool, "stewardship", 8, 9, "pool.uptime"],
    [guild, "community", 6, 1, "workshop.hosted"],
    [oracle, "governance", 2, 3, "catalyst.vote"],
  ]),
  build("big.wallet", "Holds a large stake and only delegates.", [
    [oracle, "governance", 1, 6, "delegated"],
    [oracle, "governance", 2, 6, "catalyst.vote"],
  ]),
];

export function sampleScore(soul: SampleSoul): Score {
  return score(soul.subject, soul.attestations, { now: SAMPLE_NOW, personhood: 1 });
}

export function findSample(handle: string): SampleSoul | undefined {
  return SAMPLE_SOULS.find((s) => s.handle === handle);
}
