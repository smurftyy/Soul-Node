import { describe, expect, it } from "vitest";
import { DAYS_PER_MONTH } from "./params";
import { breadthMultiplier, decay, peerTrust, score } from "./score";
import type { Attestation, Category, Issuer } from "./types";

const NOW = new Date("2026-12-15T00:00:00Z");
const oracle: Issuer = { id: "oracle", kind: "oracle", trust: 1 };

let n = 0;
function att(
  subject: string,
  issuer: Issuer,
  category: Category,
  base: number,
  monthsAgo: number,
  kind = "test",
): Attestation {
  const issuedAt = new Date(NOW.getTime() - monthsAgo * DAYS_PER_MONTH * 86_400_000).toISOString();
  return { id: `a${++n}`, subject, issuer, category, kind, base, issuedAt };
}

const round1 = (x: number) => Math.round(x * 10) / 10;
const round2 = (x: number) => Math.round(x * 100) / 100;

describe("worked examples from the spec", () => {
  it("a builder with breadth scores 47.8 SP and 6.91 votes", () => {
    const s = "builder";
    const dao: Issuer = { id: "lagos-dao", kind: "organisation", trust: 0.8 };
    const list: Attestation[] = [
      ...Array.from({ length: 12 }, () => att(s, oracle, "building", 3, 6, "pr.merged")),
      att(s, dao, "community", 6, 4, "workshop.hosted"),
      att(s, dao, "community", 6, 4, "workshop.hosted"),
      ...Array.from({ length: 6 }, (_, i) =>
        att(s, { id: `peer${i}`, kind: "peer", trust: 0.6 }, "community", 2, 3, "kudos"),
      ),
      att(s, oracle, "governance", 2, 6, "catalyst.vote"),
    ];
    const r = score(s, list, { now: NOW, personhood: 1 });
    expect(round1(r.byCategory.building)).toBe(30.3);
    expect(round1(r.byCategory.community)).toBe(11.8);
    expect(round1(r.byCategory.governance)).toBe(1.4);
    expect(r.breadth).toBe(2);
    expect(round1(r.soulPoints)).toBe(47.8);
    expect(round2(r.votingWeight)).toBe(6.91);
  });

  it("an active DRep scores 50.9 SP", () => {
    const s = "drep";
    const list = [
      ...Array.from({ length: 20 }, () => att(s, oracle, "governance", 3, 6, "drep.vote")),
      att(s, { id: "intersect", kind: "organisation", trust: 0.9 }, "governance", 15, 8, "gov.action"),
    ];
    const r = score(s, list, { now: NOW, personhood: 1 });
    expect(round1(r.soulPoints)).toBe(50.9);
    expect(round2(r.votingWeight)).toBe(7.14);
  });

  it("a whale who only delegates scores 2.1 SP, whatever the stake", () => {
    const s = "whale";
    const list = [att(s, oracle, "governance", 1, 6, "delegated"), att(s, oracle, "governance", 2, 6, "catalyst.vote")];
    const r = score(s, list, { now: NOW, personhood: 1 });
    expect(round1(r.soulPoints)).toBe(2.1);
    expect(round2(r.votingWeight)).toBe(1.46);
  });

  it("an unverified soul keeps its points but has no voting weight", () => {
    const s = "sybil";
    const r = score(s, [att(s, oracle, "governance", 3, 6)], { now: NOW, personhood: 0 });
    expect(round2(r.soulPoints)).toBe(2.12);
    expect(r.votingWeight).toBe(0);
  });
});

describe("factors", () => {
  it("halves a point after one half-life", () => {
    expect(decay(12, 12)).toBeCloseTo(0.5, 12);
    expect(decay(-3, 12)).toBe(1);
  });

  it("caps peer trust at 1", () => {
    expect(peerTrust(60)).toBe(0.6);
    expect(peerTrust(250)).toBe(1);
    expect(peerTrust(-1)).toBe(0);
  });

  it("gives 10% per extra broad category and never less than 1", () => {
    expect(breadthMultiplier(0)).toBe(1);
    expect(breadthMultiplier(1)).toBe(1);
    expect(breadthMultiplier(4)).toBeCloseTo(1.3, 12);
  });

  it("halves repeats from one issuer inside 90 days, then resets", () => {
    const s = "r";
    const dao: Issuer = { id: "dao", kind: "organisation", trust: 1 };
    const list = [att(s, dao, "community", 4, 0), att(s, dao, "community", 4, 0), att(s, dao, "community", 4, 0)];
    const reps = score(s, list, { now: NOW, personhood: 1 }).contributions.map((c) => c.repetition);
    expect(reps).toEqual([1, 0.5, 0.25]);
    const spaced = [att(s, dao, "community", 4, 7), att(s, dao, "community", 4, 0)];
    expect(score(s, spaced, { now: NOW, personhood: 1 }).contributions.map((c) => c.repetition)).toEqual([1, 1]);
  });

  it("caps a kudos at 2 points", () => {
    const s = "k";
    const r = score(s, [att(s, { id: "p", kind: "peer", trust: 1 }, "community", 5, 0)], { now: NOW, personhood: 1 });
    expect(r.soulPoints).toBe(2);
  });

  it("ignores a giver's kudos beyond 20 in a rolling year", () => {
    const s = "k2";
    const giver: Issuer = { id: "giver", kind: "peer", trust: 1 };
    const kudos = att(s, giver, "community", 2, 0);
    const earlier = Array.from({ length: 20 }, (_, i) => new Date(NOW.getTime() - (i + 1) * 86_400_000).toISOString());
    const r = score(s, [kudos], { now: NOW, personhood: 1, kudosGivenBy: new Map([["giver", earlier]]) });
    expect(r.contributions[0]!.overBudget).toBe(true);
    expect(r.soulPoints).toBe(0);
  });

  it("only scores attestations about the subject", () => {
    const r = score("me", [att("someone-else", oracle, "building", 3, 0)], { now: NOW, personhood: 1 });
    expect(r.soulPoints).toBe(0);
  });

  it("rejects trust outside [0, 1]", () => {
    expect(() =>
      score("x", [att("x", { id: "bad", kind: "organisation", trust: 2 }, "building", 1, 0)], { now: NOW, personhood: 1 }),
    ).toThrow(/trust/);
  });

  it("does not depend on input order", () => {
    const s = "o";
    const dao: Issuer = { id: "dao", kind: "organisation", trust: 0.7 };
    const list = [att(s, dao, "community", 4, 2), att(s, oracle, "building", 3, 1), att(s, dao, "community", 4, 1)];
    const a = score(s, list, { now: NOW, personhood: 1 }).soulPoints;
    const b = score(s, [...list].reverse(), { now: NOW, personhood: 1 }).soulPoints;
    expect(a).toBe(b);
  });
});
