/**
 * Hash helpers. Evidence files are SHA-256 hashed on-device before
 * upload — the hash goes into evidence_blobs.sha256 so an auditor
 * can verify the file in storage hasn't been swapped.
 *
 * expo-crypto's digestStringAsync handles strings; for raw binary
 * we read the file as base64 via expo-file-system and hash that.
 */

import * as Crypto from "expo-crypto";
import * as FileSystem from "expo-file-system";

export async function sha256File(uri: string): Promise<string> {
  // Read as base64 (RN can't expose a binary buffer directly).
  const base64 = await FileSystem.readAsStringAsync(uri, {
    encoding: FileSystem.EncodingType.Base64,
  });
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    base64,
    { encoding: Crypto.CryptoEncoding.HEX }
  );
}

export async function sha256String(s: string): Promise<string> {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, s, {
    encoding: Crypto.CryptoEncoding.HEX,
  });
}
