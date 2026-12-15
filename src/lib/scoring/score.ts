import {
  BREADTH_STEP,
  BREADTH_THRESHOLD,
  DAYS_PER_MONTH,
  HALF_LIFE_MONTHS,
  KUDOS_MAX_POINTS,
  KUDOS_PER_YEAR,
  PEER_TRUST_FULL_AT,
  REPETITION_WINDOW_DAYS,
} from "./params";
import { CATEGORIES, type Attestation, type Category, type Contribution, type Score } from "./types";

const DAY_MS = 86_400_000;

/** Trust of a peer issuer: T = min(1, giverSP / 100). */
export function peerTrust(giverSoulPoints: number): number {
  if (!Number.isFinite(giverSoulPoints) || giverSoulPoints <= 0) return 0;
  return Math.min(1, giverSoulPoints / PEER_TRUST_FULL_AT);
}

/** Decay D = 2^(-age / H), with age and H in months. Future dates do not grow. */
export function decay(ageMonths: number, halfLifeMonths: number): number {
  return Math.pow(2, -Math.max(0, ageMonths) / halfLifeMonths);
}

/** Breadth multiplier 1 + 0.1(n - 1), where n is at least 1. */
export function breadthMultiplier(categoriesAtThreshold: number): number {
  return 1 + BREADTH_STEP * (Math.max(1, categoriesAtThreshold) - 1);
}

function ageInMonths(issuedAt: string, now: Date): number {
  const t = Date.parse(issuedAt);
  if (Number.isNaN(t)) throw new Error(`Invalid issuedAt: ${issuedAt}`);
  return (now.getTime() - t) / DAY_MS / DAYS_PER_MONTH;
}

function validate(a: Attestation): void {
  if (!(a.base >= 0) || !Number.isFinite(a.base)) throw new Error(`Invalid base weight on ${a.id}`);
  const t = a.issuer.trust;
  if (!(t >= 0 && t <= 1)) throw new Error(`Issuer trust must be in [0, 1] on ${a.id}`);
  if (!CATEGORIES.includes(a.category)) throw new Error(`Unknown category on ${a.id}`);
}

/**
 * Score one soul.
 *
 * Per attestation: p = b * T * D * rho, where D halves every H_c months and
 * rho = 0.5^(k-1) for the k-th attestation from the same organisation or peer
 * within 90 days. Oracle attestations are rate-limited at issuance instead.
 * Peer kudos carry at most 2 points before decay, and a giver's kudos beyond
 * 20 in any rolling year are ignored.
 *
 * SP = (sum of category totals) * (1 + 0.1(n - 1)); V = h * sqrt(SP).
 */
export function score(
  subject: string,
  attestations: readonly Attestation[],
  options: { now: Date; personhood: 0 | 1; kudosGivenBy?: ReadonlyMap<string, readonly string[]> },
): Score {
  const mine = attestations
    .filter((a) => a.subject === subject)
    .map((a) => (validate(a), a))
    .sort((x, y) => Date.parse(x.issuedAt) - Date.parse(y.issuedAt) || x.id.localeCompare(y.id));

  const recentByIssuer = new Map<string, number[]>();
  const contributions: Contribution[] = mine.map((a) => {
    const t = Date.parse(a.issuedAt);
    let repetition = 1;
    if (a.issuer.kind !== "oracle") {
      const prior = (recentByIssuer.get(a.issuer.id) ?? []).filter(
        (p) => t - p < REPETITION_WINDOW_DAYS * DAY_MS,
      );
      repetition = Math.pow(0.5, prior.length);
      recentByIssuer.set(a.issuer.id, [...prior, t]);
    }
    const overBudget = a.issuer.kind === "peer" && !withinKudosBudget(a, options.kudosGivenBy);
    const weighted = a.base * a.issuer.trust;
    const capped = a.issuer.kind === "peer" ? Math.min(weighted, KUDOS_MAX_POINTS) : weighted;
    const d = decay(ageInMonths(a.issuedAt, options.now), HALF_LIFE_MONTHS[a.category]);
    const points = overBudget ? 0 : capped * d * repetition;
    return { attestation: a, weighted: capped, decay: d, repetition, points, overBudget };
  });

  const byCategory = Object.fromEntries(CATEGORIES.map((c) => [c, 0])) as Record<Category, number>;
  for (const c of contributions) byCategory[c.attestation.category] += c.points;

  const breadth = CATEGORIES.filter((c) => byCategory[c] >= BREADTH_THRESHOLD).length;
  const multiplier = breadthMultiplier(breadth);
  const raw = CATEGORIES.reduce((sum, c) => sum + byCategory[c], 0);
  const soulPoints = raw * multiplier;

  return {
    subject,
    byCategory,
    breadth,
    breadthMultiplier: multiplier,
    soulPoints,
    personhood: options.personhood,
    votingWeight: options.personhood * Math.sqrt(soulPoints),
    contributions,
  };
}

/**
 * True when this kudos is among the first 20 its giver issued in the rolling
 * year that ends at it. `kudosGivenBy` maps a giver to the ISO timestamps of
 * every kudos they gave, to any subject. Without it, the budget is not checked.
 */
function withinKudosBudget(
  a: Attestation,
  kudosGivenBy: ReadonlyMap<string, readonly string[]> | undefined,
): boolean {
  const given = kudosGivenBy?.get(a.issuer.id);
  if (!given) return true;
  const t = Date.parse(a.issuedAt);
  const earlier = given.filter((g) => {
    const gt = Date.parse(g);
    return gt < t && t - gt < 365 * DAY_MS;
  }).length;
  return earlier < KUDOS_PER_YEAR;
}
