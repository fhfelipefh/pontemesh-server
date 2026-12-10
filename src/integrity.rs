//! Merkle root over the SHA-256 of every fragment, in manifest order.

use anyhow::bail;
use sha2::{Digest, Sha256};

/// Leaves are the fragment hashes. A parent is `SHA-256(0x01 || left || right)`
/// and an unpaired node moves up unchanged. An empty object hashes to
/// `SHA-256("")`. The SDK implements the same rule.
pub fn merkle_root<'a>(fragment_hashes: impl Iterator<Item = &'a str>) -> anyhow::Result<String> {
    let mut level = fragment_hashes
        .map(decode_sha256)
        .collect::<anyhow::Result<Vec<_>>>()?;
    if level.is_empty() {
        return Ok(format!("{:x}", Sha256::digest([])));
    }
    while level.len() > 1 {
        level = level
            .chunks(2)
            .map(|pair| match pair {
                [left, right] => Sha256::new()
                    .chain_update([1u8])
                    .chain_update(left)
                    .chain_update(right)
                    .finalize()
                    .into(),
                _ => pair[0],
            })
            .collect();
    }
    Ok(level[0].iter().map(|byte| format!("{byte:02x}")).collect())
}

fn decode_sha256(value: &str) -> anyhow::Result<[u8; 32]> {
    if value.len() != 64 || !value.bytes().all(|byte| byte.is_ascii_hexdigit()) {
        bail!("fragment hash is not a SHA-256 digest");
    }
    let mut digest = [0u8; 32];
    for (index, byte) in digest.iter_mut().enumerate() {
        *byte = u8::from_str_radix(&value[index * 2..index * 2 + 2], 16)?;
    }
    Ok(digest)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn matches_the_sdk_test_vector() {
        let hashes = ["a", "b", "c"].map(|value| format!("{:x}", Sha256::digest(value)));
        assert_eq!(
            merkle_root(hashes.iter().map(String::as_str)).unwrap(),
            "1394b29c3086a6150915a75bd1ab6c5dd7e461ec0c5e7d31939ae192d08eb59a"
        );
    }

    #[test]
    fn rejects_a_malformed_hash() {
        assert!(merkle_root(["xyz"].into_iter()).is_err());
    }
}
