//// Shared types and constants for the SoulNode validators.

use aiken/crypto.{VerificationKeyHash}
use aiken/primitive/bytearray

/// CIP-67 asset name prefix for a CIP-68 reference token (label 100).
pub const label_100: ByteArray = #"000643b0"

/// CIP-67 asset name prefix for a CIP-68 non-fungible user token (label 222).
pub const label_222: ByteArray = #"000de140"

/// The `extra` field of a soul's CIP-68 datum.
pub type SoulExtra {
  owner: VerificationKeyHash,
}

/// CIP-68 datum: `Constr 0 [metadata, version, extra]`.
pub type SoulDatum {
  metadata: Data,
  version: Int,
  extra: SoulExtra,
}

/// Redeemer of the soul minting policy.
pub type SoulAction {
  MintSoul { owner: VerificationKeyHash }
  BurnSoul { owner: VerificationKeyHash }
}

/// Asset name of the reference token for a given owner.
pub fn reference_name(owner: VerificationKeyHash) -> ByteArray {
  bytearray.concat(label_100, owner)
}

/// Asset name of the user token for a given owner.
pub fn user_name(owner: VerificationKeyHash) -> ByteArray {
  bytearray.concat(label_222, owner)
}

test asset_names_are_32_bytes() {
  let owner = #"00000000000000000000000000000000000000000000000000000001"
  and {
    bytearray.length(reference_name(owner)) == 32,
    bytearray.length(user_name(owner)) == 32,
  }
}
