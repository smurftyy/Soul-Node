import { utf8ToBytes } from "@noble/hashes/utils.js";
import { describe, expect, it } from "vitest";
import { canonicalize } from "./canonical";
import { attestationLeaf, leafHash, merkleProof, merkleRoot, nodeHash, verifyProof } from "./merkle";
import { bytesToHex } from "@noble/hashes/utils.js";

const abc = ["a", "b", "c"].map(utf8ToBytes);

describe("canonical JSON", () => {
  it("sorts keys and drops undefined", () => {
    expect(canonicalize({ b: 1, a: [true, null, "x"], c: undefined })).toBe('{"a":[true,null,"x"],"b":1}');
  });
  it("gives one encoding regardless of key order", () => {
    expect(canonicalize({ x: { b: 2, a: 1 } })).toBe(canonicalize({ x: { a: 1, b: 2 } }));
  });
  it("rejects values JSON cannot round-trip", () => {
    expect(() => canonicalize({ n: Number.NaN })).toThrow();
  });
});

describe("Merkle tree", () => {
  it("matches the vector shared with the Aiken library", () => {
    expect(merkleRoot(abc)).toBe("17321db51c1ef3ec1f77e271aa300b4e5c6091708bcba37e46025774a26142ee");
  });

  it("proves every leaf for sizes 1 to 9", () => {
    for (let size = 1; size <= 9; size++) {
      const leaves = Array.from({ length: size }, (_, i) => attestationLeaf({ id: `a${i}` }));
      const root = merkleRoot(leaves);
      leaves.forEach((leaf, i) => expect(verifyProof(root, leaf, merkleProof(leaves, i))).toBe(true));
    }
  });

  it("rejects a tampered leaf", () => {
    const root = merkleRoot(abc);
    expect(verifyProof(root, utf8ToBytes("x"), merkleProof(abc, 0))).toBe(false);
  });

  it("does not accept an inner node as a leaf", () => {
    const ab = nodeHash(leafHash(abc[0]!), leafHash(abc[1]!));
    expect(verifyProof(merkleRoot(abc), ab, [{ side: "right", hash: bytesToHex(leafHash(abc[2]!)) }])).toBe(false);
  });
});
