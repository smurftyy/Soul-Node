import { blake2b } from "@noble/hashes/blake2.js";
import { bytesToHex, concatBytes, hexToBytes, utf8ToBytes } from "@noble/hashes/utils.js";
import { canonicalize } from "./canonical";

/**
 * Merkle trees over attestation batches. The on-chain twin is
 * contracts/lib/soulnode/merkle.ak and both must agree byte for byte:
 *   leaf = blake2b-256(0x00 || bytes)
 *   node = blake2b-256(0x01 || left || right)
 * An odd node at the end of a level is promoted unchanged.
 */

export type Step = { side: "left" | "right"; hash: string };

const hash = (bytes: Uint8Array) => blake2b(bytes, { dkLen: 32 });
const LEAF = Uint8Array.of(0);
const NODE = Uint8Array.of(1);

export function leafHash(leaf: Uint8Array): Uint8Array {
  return hash(concatBytes(LEAF, leaf));
}

export function nodeHash(left: Uint8Array, right: Uint8Array): Uint8Array {
  return hash(concatBytes(NODE, left, right));
}

/** Leaf bytes for an attestation: its canonical JSON as UTF-8. */
export function attestationLeaf(attestation: unknown): Uint8Array {
  return utf8ToBytes(canonicalize(attestation));
}

function levels(leaves: readonly Uint8Array[]): Uint8Array[][] {
  if (leaves.length === 0) throw new Error("A Merkle tree needs at least one leaf");
  const out: Uint8Array[][] = [leaves.map(leafHash)];
  while (out[out.length - 1]!.length > 1) {
    const prev = out[out.length - 1]!;
    const next: Uint8Array[] = [];
    for (let i = 0; i < prev.length; i += 2) {
      next.push(i + 1 < prev.length ? nodeHash(prev[i]!, prev[i + 1]!) : prev[i]!);
    }
    out.push(next);
  }
  return out;
}

export function merkleRoot(leaves: readonly Uint8Array[]): string {
  const all = levels(leaves);
  return bytesToHex(all[all.length - 1]![0]!);
}

export function merkleProof(leaves: readonly Uint8Array[], index: number): Step[] {
  if (!Number.isInteger(index) || index < 0 || index >= leaves.length) throw new Error("Leaf index out of range");
  const proof: Step[] = [];
  let i = index;
  for (const level of levels(leaves).slice(0, -1)) {
    const sibling = i % 2 === 0 ? i + 1 : i - 1;
    if (sibling < level.length) {
      proof.push({ side: i % 2 === 0 ? "right" : "left", hash: bytesToHex(level[sibling]!) });
    }
    i = Math.floor(i / 2);
  }
  return proof;
}

export function verifyProof(root: string, leaf: Uint8Array, proof: readonly Step[]): boolean {
  let acc = leafHash(leaf);
  for (const step of proof) {
    const sibling = hexToBytes(step.hash);
    acc = step.side === "left" ? nodeHash(sibling, acc) : nodeHash(acc, sibling);
  }
  return bytesToHex(acc) === root.toLowerCase();
}
