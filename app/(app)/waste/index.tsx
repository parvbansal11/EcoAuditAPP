/**
 * Pillar 3 — Waste Chain-of-Custody (stub).
 *
 * Phase 3 implementation outline:
 *
 *   1. Roles `hostel_staff`, `transporter`, `recycler` are added to
 *      the `user_role` enum (already declared, just not exposed in
 *      onboarding). Each role gets a tailored screen.
 *
 *   2. Hostel staff creates a `waste_manifests` row with a bag_code,
 *      type, and weight. Their handoff to transport is the first
 *      `waste_handoffs` row.
 *
 *   3. Transporter scans the bag_code on pickup AND on dropoff —
 *      two handoff rows (origin→transport, transport→recycler).
 *
 *   4. Recycler confirms inflow — closes the manifest by setting
 *      `current_state = 'reconciled'`.
 *
 *   5. Every state transition writes to audit_log; the SWM 2026
 *      compliance export reads from there.
 */

import Screen from "@/ui/Screen";
import { Display, Body, Eyebrow } from "@/ui/Text";
import { Stack } from "@/ui/Stack";
import Card from "@/ui/Card";

export default function WasteHome() {
  return (
    <Screen>
      <Stack gap="3xl">
        <Stack gap="md">
          <Eyebrow>Pillar 3 — Waste</Eyebrow>
          <Display>Hostel to recycler, end-to-end.</Display>
          <Body tone="secondary">
            Every transfer of waste — origin to transport, transport to recycler —
            is logged as a handoff. EcoAudit reconciles the chain into a
            tamper-proof manifest that satisfies SWM 2026 traceability.
          </Body>
        </Stack>

        <Card padding="lg">
          <Stack gap="md">
            <Eyebrow tone="gold">Not yet built</Eyebrow>
            <Body>
              Phase 3. The tables{" "}
              <Body style={{ fontWeight: "600" }}>waste_manifests</Body> and{" "}
              <Body style={{ fontWeight: "600" }}>waste_handoffs</Body> are in
              place. Three additional roles (hostel_staff / transporter /
              recycler) are reserved in the user_role enum but not exposed in
              onboarding yet.
            </Body>
          </Stack>
        </Card>
      </Stack>
    </Screen>
  );
}
