//// The soul token: a soul-bound CIP-68 identity.
////
//// Minting a soul produces two tokens under one policy:
////   - a reference token (label 100) carrying the CIP-68 datum, and
////   - a user token (label 222) that proves ownership.
//// Both must be locked at `soul_lock`, which only lets them move back to
//// itself under the same owner, or be burned. The tokens therefore cannot be
//// transferred or sold. Reputation itself is never stored here: Soul Points
//// are computed off-chain from signed attestations (see docs/spec.md).
////
//// The owner pays the minimum ADA and the fee for their own mint.

use aiken/collection/dict
use aiken/collection/list
use aiken/crypto.{ScriptHash, VerificationKeyHash}
use cardano/address.{Address, Script}
use cardano/assets.{PolicyId, Value}
use cardano/transaction.{
  InlineDatum, Input, NoDatum, Output, OutputReference, Transaction,
}
use soulnode/types.{
  BurnSoul, MintSoul, SoulAction, SoulDatum, SoulExtra, reference_name,
  user_name,
}

/// The owner recorded in an output's datum, if it carries a valid soul datum.
fn owner_of(output: Output) -> Option<VerificationKeyHash> {
  when output.datum is {
    InlineDatum(data) ->
      if data is SoulDatum {
        Some(data.extra.owner)
      } else {
        None
      }
    _ -> None
  }
}

fn held_by(output: Output, lock: ScriptHash, owner: VerificationKeyHash) -> Bool {
  and {
    output.address.payment_credential == Script(lock),
    owner_of(output) == Some(owner),
  }
}

fn total(outputs: List<Output>) -> Value {
  list.foldl(outputs, assets.zero, fn(o, acc) { assets.merge(acc, o.value) })
}

validator soul_lock {
  spend(
    datum: Option<SoulDatum>,
    _redeemer: Data,
    own_ref: OutputReference,
    self: Transaction,
  ) {
    expect Some(SoulDatum { extra: SoulExtra { owner }, .. }) = datum
    expect Some(own_input) = transaction.find_input(self.inputs, own_ref)
    expect Script(lock) = own_input.output.address.payment_credential

    let spent =
      self.inputs
        |> list.map(fn(i) { i.output })
        |> list.filter(fn(o) { held_by(o, lock, owner) })
        |> total
        |> assets.without_lovelace
    let returned =
      self.outputs
        |> list.filter(fn(o) { held_by(o, lock, owner) })
        |> total

    and {
      list.has(self.extra_signatories, owner),
      // Every soul asset spent from this lock either comes back to it under the
      // same owner or is burned. Summing all of the owner's inputs at once means
      // one returning output cannot satisfy two inputs.
      assets.flatten(spent)
        |> list.all(
            fn((policy, name, quantity)) {
              assets.quantity_of(returned, policy, name) - assets.quantity_of(
                self.mint,
                policy,
                name,
              ) >= quantity
            },
          ),
    }
  }

  else(_) {
    fail
  }
}

validator soul_mint(lock: ScriptHash) {
  mint(action: SoulAction, policy_id: PolicyId, self: Transaction) {
    let minted = assets.tokens(self.mint, policy_id) |> dict.to_pairs
    when action is {
      MintSoul { owner } -> {
        let ref = reference_name(owner)
        let user = user_name(owner)
        let locked =
          fn(name) {
            list.any(
              self.outputs,
              fn(o) {
                held_by(o, lock, owner) && assets.quantity_of(
                  o.value,
                  policy_id,
                  name,
                ) == 1
              },
            )
          }
        and {
          list.has(self.extra_signatories, owner),
          minted == [Pair(ref, 1), Pair(user, 1)],
          locked(ref),
          locked(user),
        }
      }
      BurnSoul { owner } -> and {
          list.has(self.extra_signatories, owner),
          minted == [Pair(reference_name(owner), -1), Pair(user_name(owner), -1)],
        }
    }
  }

  else(_) {
    fail
  }
}

// ## Tests

const alice: VerificationKeyHash =
  #"a11ce00000000000000000000000000000000000000000000000000a"

const mallory: VerificationKeyHash =
  #"ba0ba00000000000000000000000000000000000000000000000000b"

const lock_hash: ScriptHash =
  #"10c4000000000000000000000000000000000000000000000000000c"

const policy: PolicyId =
  #"501000000000000000000000000000000000000000000000000000dd"

fn soul_datum(owner: VerificationKeyHash) -> SoulDatum {
  SoulDatum { metadata: "", version: 1, extra: SoulExtra { owner } }
}

fn at_lock(owner: VerificationKeyHash, value: Value) -> Output {
  Output {
    address: Address { payment_credential: Script(lock_hash), stake_credential: None },
    value,
    datum: InlineDatum(soul_datum(owner)),
    reference_script: None,
  }
}

fn at_wallet(value: Value) -> Output {
  Output {
    address: address.from_verification_key(mallory),
    value,
    datum: NoDatum,
    reference_script: None,
  }
}

fn soul(owner: VerificationKeyHash, q: Int) -> Value {
  assets.from_asset(policy, reference_name(owner), q)
    |> assets.add(policy, user_name(owner), q)
}

fn with_ada(v: Value) -> Value {
  assets.merge(assets.from_lovelace(2_000_000), v)
}

const own_ref: OutputReference =
  OutputReference { transaction_id: #"00", output_index: 0 }

fn spending(outputs: List<Output>, mint: Value, signer: VerificationKeyHash) {
  Transaction {
    ..transaction.placeholder,
    inputs: [
      Input { output_reference: own_ref, output: at_lock(alice, with_ada(soul(alice, 1))) },
    ],
    outputs: outputs,
    mint: mint,
    extra_signatories: [signer],
  }
}

test mint_to_lock_passes() {
  let tx =
    Transaction {
      ..transaction.placeholder,
      outputs: [at_lock(alice, with_ada(soul(alice, 1)))],
      mint: soul(alice, 1),
      extra_signatories: [alice],
    }
  soul_mint.mint(lock_hash, MintSoul { owner: alice }, policy, tx)
}

test mint_to_wallet_fails() fail {
  let tx =
    Transaction {
      ..transaction.placeholder,
      outputs: [at_wallet(with_ada(soul(alice, 1)))],
      mint: soul(alice, 1),
      extra_signatories: [alice],
    }
  soul_mint.mint(lock_hash, MintSoul { owner: alice }, policy, tx)
}

test mint_without_owner_signature_fails() fail {
  let tx =
    Transaction {
      ..transaction.placeholder,
      outputs: [at_lock(alice, with_ada(soul(alice, 1)))],
      mint: soul(alice, 1),
      extra_signatories: [mallory],
    }
  soul_mint.mint(lock_hash, MintSoul { owner: alice }, policy, tx)
}

test mint_extra_tokens_fails() fail {
  let mint = assets.add(soul(alice, 1), policy, "extra", 1)
  let tx =
    Transaction {
      ..transaction.placeholder,
      outputs: [at_lock(alice, with_ada(mint))],
      mint: mint,
      extra_signatories: [alice],
    }
  soul_mint.mint(lock_hash, MintSoul { owner: alice }, policy, tx)
}

test return_to_lock_passes() {
  let tx = spending([at_lock(alice, with_ada(soul(alice, 1)))], assets.zero, alice)
  soul_lock.spend(Some(soul_datum(alice)), Void, own_ref, tx)
}

test transfer_to_wallet_fails() fail {
  let tx = spending([at_wallet(with_ada(soul(alice, 1)))], assets.zero, alice)
  soul_lock.spend(Some(soul_datum(alice)), Void, own_ref, tx)
}

test reassign_owner_fails() fail {
  let tx = spending([at_lock(mallory, with_ada(soul(alice, 1)))], assets.zero, alice)
  soul_lock.spend(Some(soul_datum(alice)), Void, own_ref, tx)
}

test spend_without_owner_signature_fails() fail {
  let tx = spending([at_lock(alice, with_ada(soul(alice, 1)))], assets.zero, mallory)
  soul_lock.spend(Some(soul_datum(alice)), Void, own_ref, tx)
}

test burn_passes() {
  let tx = spending([], soul(alice, -1), alice)
  and {
    soul_lock.spend(Some(soul_datum(alice)), Void, own_ref, tx),
    soul_mint.mint(lock_hash, BurnSoul { owner: alice }, policy, tx),
  }
}
