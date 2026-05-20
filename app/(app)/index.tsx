/**
 * Dashboard. A calm summary surface — three blocks:
 *
 *   1. Greeting + role (so the user knows what they can do here).
 *   2. Active session card (only renders if there is one).
 *   3. Recent audit log (last 5 entries — full feed lives on /log).
 *
 * Composition reads top-to-bottom like a Notion page: one column,
 * generous gaps, no decorative chrome.
 */

import { useRouter } from "expo-router";
import { View, StyleSheet } from "react-native";

import Screen from "@/ui/Screen";
import { Display, H2, Body, BodySm, Eyebrow } from "@/ui/Text";
import { Stack, Row } from "@/ui/Stack";
import Card from "@/ui/Card";
import Button from "@/ui/Button";
import Pill from "@/ui/Pill";
import Divider from "@/ui/Divider";
import Logo from "@/ui/Logo";
import { useAuthStore } from "@/hooks/useAuth";
import { useActiveSession } from "@/hooks/useEvents";
import { useAuditLog } from "@/hooks/useAuditLog";
import { color, space } from "@/theme/tokens";
import { auditActionLabel } from "@/lib/labels";

export default function Dashboard() {
  const router = useRouter();
  const profile = useAuthStore((s) => s.profile);
  const signOut = useAuthStore((s) => s.signOut);
  const { data: session } = useActiveSession(profile?.id);
  const { data: audit } = useAuditLog();
  const recent = audit?.pages.flat().slice(0, 5) ?? [];

  const greeting =
    profile?.full_name?.split(" ")[0] ?? profile?.id?.slice(0, 6) ?? "there";

  return (
    <Screen>
      <Stack gap="3xl">
        {/* ── Header ── */}
        <Row justify="space-between">
          <Logo size={24} />
          <Button label="Sign out" variant="text" onPress={signOut} />
        </Row>

        <Stack gap="md">
          <Eyebrow>Welcome back</Eyebrow>
          <Display>Hi, {greeting}.</Display>
          <Row gap="sm">
            <Pill label={profile?.role ?? "loading…"} tone="neutral" />
            {profile?.verified && <Pill label="Verified" tone="verifiable" />}
          </Row>
        </Stack>

        <Divider />

        {/* ── Active session ── */}
        {session ? (
          <Stack gap="md">
            <Eyebrow tone="gold">Active session</Eyebrow>
            <Card
              onPress={() => router.push({ pathname: "/capture/session/[id]", params: { id: session.id } })}
              padding="lg"
            >
              <Stack gap="sm">
                <BodySm tone="tertiary">In progress since {new Date(session.started_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</BodySm>
                <H2>Resume your session</H2>
                <Body tone="secondary">
                  Continue capturing photo evidence or stop the session when you&rsquo;re done.
                </Body>
              </Stack>
            </Card>
          </Stack>
        ) : (
          <Stack gap="md">
            <Eyebrow tone="gold">Get started</Eyebrow>
            <Card padding="lg">
              <Stack gap="md">
                <H2>Log an event session</H2>
                <Body tone="secondary">
                  Pick an event from Capture to start a verified session at the
                  event site. Your location is recorded only during the session.
                </Body>
                <Button label="Browse events" onPress={() => router.push("/capture")} />
              </Stack>
            </Card>
          </Stack>
        )}

        {/* ── Recent activity ── */}
        <Stack gap="md">
          <Row justify="space-between">
            <Eyebrow>Recent activity</Eyebrow>
            <Button label="Open log" variant="text" onPress={() => router.push("/log")} />
          </Row>

          {recent.length === 0 ? (
            <Body tone="tertiary">Nothing logged yet. Your audit trail starts here.</Body>
          ) : (
            <View style={styles.list}>
              {recent.map((row) => (
                <View key={row.id} style={styles.logRow}>
                  <BodySm tone="primary">{auditActionLabel(row.action)}</BodySm>
                  <BodySm tone="tertiary">
                    {new Date(row.created_at).toLocaleString([], { dateStyle: "short", timeStyle: "short" })}
                  </BodySm>
                </View>
              ))}
            </View>
          )}
        </Stack>
      </Stack>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: {
    borderTopWidth: 1,
    borderTopColor: color.border.hairline,
  },
  logRow: {
    paddingVertical: space.md,
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: color.border.hairline,
    alignItems: "center",
  },
});
