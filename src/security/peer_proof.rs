//! Proof that a peer request comes from the holder of an access package.
//!
//! `HMAC-SHA256(key = SHA-256 hex of the package token, message = package id,
//! libp2p PeerId and manifest id)`. The Origin stores only the token hash, and
//! the proof is bound to the PeerId authenticated by the Noise channel, so a
//! serving peer cannot replay it from another identity.

use hmac::{Hmac, Mac};
use sha2::Sha256;

pub fn verify(
    package_token_hash: &str,
    package_id: &str,
    peer_id: &str,
    manifest_id: &str,
    proof: &str,
) -> bool {
    let Some(proof) = decode_hex(proof) else {
        return false;
    };
    let Ok(mut mac) = Hmac::<Sha256>::new_from_slice(package_token_hash.as_bytes()) else {
        return false;
    };
    mac.update(
        format!("pontemesh.peer-proof.v1\n{package_id}\n{peer_id}\n{manifest_id}").as_bytes(),
    );
    mac.verify_slice(&proof).is_ok()
}

fn decode_hex(value: &str) -> Option<Vec<u8>> {
    if value.len() != 64 || !value.bytes().all(|byte| byte.is_ascii_hexdigit()) {
        return None;
    }
    (0..value.len())
        .step_by(2)
        .map(|index| u8::from_str_radix(&value[index..index + 2], 16).ok())
        .collect()
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::security::token::hash_bearer_token;

    const PROOF: &str = "1fd06ac09d8d1df88d4d997b7b64f601a0a4311c26ebd07ba72104c21d827f9c";

    #[test]
    fn accepts_the_sdk_test_vector_only_for_the_same_identity() {
        let hash = hash_bearer_token("pm_ap_example");
        assert!(verify(&hash, "package-b", "12D3peer", "manifest-1", PROOF));
        assert!(!verify(
            &hash,
            "package-b",
            "12D3other",
            "manifest-1",
            PROOF
        ));
        assert!(!verify(&hash, "package-b", "12D3peer", "manifest-2", PROOF));
        assert!(!verify(
            &hash_bearer_token("pm_ap_wrong"),
            "package-b",
            "12D3peer",
            "manifest-1",
            PROOF
        ));
    }
}
