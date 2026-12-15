import type { Category } from "./types";

/** Days in an average Gregorian month. Ages are measured in these months. */
export const DAYS_PER_MONTH = 365.2425 / 12;

/** Half-life of a point in each category, in months. */
export const HALF_LIFE_MONTHS: Record<Category, number> = {
  governance: 12,
  community: 12,
  stewardship: 18,
  building: 24,
};

/** Window inside which repeated attestations from one issuer are halved. */
export const REPETITION_WINDOW_DAYS = 90;

/** A category counts towards breadth once it holds this many points. */
export const BREADTH_THRESHOLD = 10;

/** Bonus per extra category that passes the breadth threshold. */
export const BREADTH_STEP = 0.1;

/** Peer trust reaches 1 when the giver holds this many Soul Points. */
export const PEER_TRUST_FULL_AT = 100;

/** Most points a single kudos can carry before decay. */
export const KUDOS_MAX_POINTS = 2;

/** Kudos a soul can give in any rolling year. */
export const KUDOS_PER_YEAR = 20;

/** Points per category that fill one quarter of the soul seal. */
export const SEAL_REFERENCE = 40;
