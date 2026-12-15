import { KoiosProvider } from "@meshsdk/core";

/**
 * Chain data comes from Koios. Blockfrost, which v1 assumed, closes its
 * preprod network on 30 December 2026 and mainnet on 31 January 2027.
 *
 * Always pass the API key: without one the provider sends an empty bearer
 * token and Koios answers with empty results.
 */
export type Network = "mainnet" | "preprod" | "preview";

const KOIOS_NETWORK = { mainnet: "api", preprod: "preprod", preview: "preview" } as const;

export function network(): Network {
  const n = process.env.NEXT_PUBLIC_NETWORK ?? "preprod";
  if (n !== "mainnet" && n !== "preprod" && n !== "preview") throw new Error(`Unknown network: ${n}`);
  return n;
}

/** Server-side only: the Koios key must never reach the browser. */
export function chainProvider(): KoiosProvider {
  if (typeof window !== "undefined") throw new Error("chainProvider() runs on the server only");
  const key = process.env.KOIOS_API_KEY;
  if (!key) throw new Error("KOIOS_API_KEY is not set. See .env.example.");
  return new KoiosProvider(KOIOS_NETWORK[network()], key);
}
