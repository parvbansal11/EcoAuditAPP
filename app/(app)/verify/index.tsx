/**
 * Pillar 2 — Mutual Proof Verification (stub).
 *
 * Phase 2 implementation outline (so the next session has a clear
 * starting point):
 *
 *   1. "Show my code" → generate a short-lived signed payload
 *      ({ event_id, initiator_id, nonce, exp }) and render as a QR
 *      using react-native-qrcode-svg. Insert row in qr_handshakes.
 *
 *   2. "Scan a code" → expo-camera barcode scanner, decode payload,
 *      verify signature server-side via an Edge Function or RPC,
 *      then PATCH qr_handshakes.counterparty_id + confirmed_at.
 *
 *   3. Both sides write to audit_log on success.
 *
 * Data model in supabase/migrations/0001_init.sql already includes
 * the qr_handshakes table + the RLS policies it needs.
 */

import Screen from "@/ui/Screen";
import { Display, Body, Eyebrow } from "@/ui/Text";
import { Stack } from "@/ui/Stack";
import Card from "@/ui/Card";

export default function VerifyHome() {
  return (
    <Screen>
      <Stack gap="3xl">
        <Stack gap="md">
          <Eyebrow>Pillar 2 — Verify</Eyebrow>
          <Display>Mutual proof of presence.</Display>
          <Body tone="secondary">
            Two-party verification eliminates single-sided reporting. Peer-to-peer QR
            handshake confirms both participants were at the event at the same time.
          </Body>
        </Stack>

        <Card padding="lg">
          <Stack gap="md">
            <Eyebrow tone="gold">Not yet built</Eyebrow>
            <Body>
              This is Phase 2. The data model is in place — see{" "}
              <Body style={{ fontWeight: "600" }}>qr_handshakes</Body> in
              supabase/migrations/0001_init.sql — and the comment block at the
              top of this file documents the implementation plan.
            </Body>
            <Body tone="secondary">
              When this ships, you&rsquo;ll be able to show or scan a
              short-lived QR code to confirm a counterparty was present.
            </Body>
          </Stack>
        </Card>
      </Stack>
    </Screen>
  );
}
