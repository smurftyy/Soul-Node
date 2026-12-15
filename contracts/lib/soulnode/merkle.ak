//// Merkle proofs for attestation batches.
////
//// Mirrors `src/lib/attestation/merkle.ts`. Leaves and inner nodes are
//// domain-separated with a one-byte prefix (0x00 for leaves, 0x01 for nodes)
//// so that a node hash can never be presented as a leaf.

use aiken/collection/list
use aiken/crypto.{blake2b_256}
use aiken/primitive/bytearray

/// One step of a proof: the sibling hash and the side on which it sits.
pub type Step {
  Left(ByteArray)
  Right(ByteArray)
}

pub fn leaf_hash(leaf: ByteArray) -> ByteArray {
  blake2b_256(bytearray.push(leaf, 0))
}

pub fn node_hash(left: ByteArray, right: ByteArray) -> ByteArray {
  blake2b_256(bytearray.push(bytearray.concat(left, right), 1))
}

/// Recompute the root implied by a leaf and its proof.
pub fn root_of(leaf: ByteArray, proof: List<Step>) -> ByteArray {
  list.foldl(
    proof,
    leaf_hash(leaf),
    fn(step, acc) {
      when step is {
        Left(sibling) -> node_hash(sibling, acc)
        Right(sibling) -> node_hash(acc, sibling)
      }
    },
  )
}

pub fn verify(root: ByteArray, leaf: ByteArray, proof: List<Step>) -> Bool {
  root_of(leaf, proof) == root
}

// Fixed vector shared with the TypeScript implementation: leaves "a", "b", "c".
const vector_root: ByteArray =
  #"17321db51c1ef3ec1f77e271aa300b4e5c6091708bcba37e46025774a26142ee"

test proof_for_first_leaf() {
  let b = leaf_hash("b")
  let c = leaf_hash("c")
  verify(vector_root, "a", [Right(b), Right(c)])
}

test proof_for_odd_leaf() {
  let ab = node_hash(leaf_hash("a"), leaf_hash("b"))
  verify(vector_root, "c", [Left(ab)])
}

test tampered_leaf_is_rejected() {
  let b = leaf_hash("b")
  let c = leaf_hash("c")
  !verify(vector_root, "x", [Right(b), Right(c)])
}

test node_cannot_pose_as_leaf() {
  let ab = node_hash(leaf_hash("a"), leaf_hash("b"))
  !verify(vector_root, ab, [Right(leaf_hash("c"))])
}
