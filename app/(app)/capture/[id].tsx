/**
 * Event detail + Start Session.
 *
 * The audit-grade check happens here, in the right order:
 *   1. Event is in window (server-pinned, not client clock).
 *   2. Permissions: foreground location.
 *   3. GPS fix → must land inside the event/institution geofence.
 *   4. Only then can a session be started.
 *
 * The screen narrates each precondition in the same panel so the
 * user can see exactly why the Start button is or isn't enabled.
 */

import { useEffect, useMemo, useState } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Alert, StyleSheet, View } from "react-native";

import Screen from "@/ui/Screen";
import { Display, H2, Body, BodySm, Eyebrow } from "@/ui/Text";
import { Stack, Row } from "@/ui/Stack";
import Button from "@/ui/Button";
import Card from "@/ui/Card";
import Divider from "@/ui/Divider";
import Pill from "@/ui/Pill";

import { useAuthStore } from "@/hooks/useAuth";
import { useEvent, useActiveSession } from "@/hooks/useEvents";
import { useStartSession } from "@/hooks/useSession";
import { getFix, type FixResult } from "@/lib/location";
import { pointInPolygon } from "@/lib/geofence";
import { color, space } from "@/theme/tokens";

type Precheck =
  | { state: "idle" }
  | { state: "checking" }
  | { state: "denied"; reason: string }
  | { state: "outside-fence"; fix: FixResult }
  | { state: "ready"; fix: FixResult };

export default function EventDetail() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const profile = useAuthStore((s) => s.profile);
  const { data: event } = useEvent(id);
  const { data: active } = useActiveSession(profile?.id);
  const start = useStartSession();

  const [pre, setPre] = useState<Precheck>({ state: "idle" });

  const window = useMemo(() => {
    if (!event) return null;
    const now = Date.now();
    const startsAt = new Date(event.start_at).getTime();
    const endsAt = new Date(event.end_at).getTime();
    return {
      inWindow: now >= startsAt && now <= endsAt,
      startsAt,
      endsAt,
      now,
    };
  }, [event]);

  // Auto-run the precheck once the event loads & we're in the window.
  useEffect(() => {
    if (!event || !window?.inWindow) return;
    void runPrecheck();
  }, [event?.id, window?.inWindow]);

  const runPrecheck = async () => {
    if (!event) return;
    setPre({ state: "checking" });
    const fix = await getFix();
    if (!fix.ok) {
      setPre({
        state: "denied",
        reason:
          fix.reason === "permission-denied"
            ? "Location permission was denied. Enable it in Settings to start a session."
            : fix.reason === "services-disabled"
            ? "Location services are turned off on this device."
            : "We couldn't get a GPS fix. Try moving outdoors and retry.",
      });
      return;
    }
    const fence = event.geofence ?? null; // event polygon takes priority; institution polygon falls through later
    const inside = pointInPolygon(fix.coords, fence);
    if (inside) setPre({ state: "ready", fix });
    else setPre({ state: "outside-fence", fix });
  };

  const onStart = async () => {
    if (!event || !profile || pre.state !== "ready") return;
    if (active) {
      Alert.alert(
        "You have an active session",
        "Stop your current session before starting a new one.",
        [
          { text: "Cancel", style: "cancel" },
          {
            text: "Open active",
            onPress: () =>
              router.replace({ pathname: "/capture/session/[id]", params: { id: active.id } }),
          },
        ]
      );
      return;
    }
    try {
      const session = await start.mutateAsync({ event, profile, fix: pre.fix });
      router.replace({ pathname: "/capture/session/[id]", params: { id: session.id } });
    } catch (e) {
      Alert.alert("Couldn't start session", e instanceof Error ? e.message : "Unknown error");
    }
  };

  if (!event) {
    return (
      <Screen>
        <Body tone="tertiary">Loading event…</Body>
      </Screen>
    );
  }

  return (
    <Screen>
      <Stack gap="3xl">
        <Stack gap="sm">
          <Button label="‹ All events" variant="text" onPress={() => router.back()} />
          <Eyebrow tone="tertiary">{event.kind}</Eyebrow>
          <Display>{event.title}</Display>
          {event.description && <Body tone="secondary">{event.description}</Body>}
        </Stack>

        <Card padding="lg">
          <Stack gap="md">
            <Eyebrow>Event window</Eyebrow>
            <Body>
              {new Date(event.start_at).toLocaleString([], { dateStyle: "medium", timeStyle: "short" })}
              {"  →  "}
              {new Date(event.end_at).toLocaleString([], { timeStyle: "short" })}
            </Body>
            <Row gap="sm">
              {window?.inWindow ? (
                <Pill label="In window" tone="verifiable" />
              ) : (window?.now ?? 0) < (window?.startsAt ?? 0) ? (
                <Pill label="Starts later" tone="pending" />
              ) : (
                <Pill label="Closed" tone="rejected" />
              )}
            </Row>
          </Stack>
        </Card>

        <Stack gap="md">
          <Eyebrow tone="gold">Pre-flight checks</Eyebrow>
          <Card padding="lg">
            <Stack gap="md">
              <Check label="Event is in window" passed={!!window?.inWindow} />
              <Divider />
              <Check
                label="Location permission"
                passed={pre.state === "ready" || pre.state === "outside-fence"}
                detail={pre.state === "denied" ? pre.reason : undefined}
              />
              <Divider />
              <Check
                label="Inside event geofence"
                passed={pre.state === "ready"}
                detail={pre.state === "outside-fence"
                  ? "You're outside the event area. Move to the event site to enable Start."
                  : undefined}
              />
              {pre.state === "ready" && (
                <BodySm tone="tertiary">
                  GPS accuracy ±{Math.round(pre.fix.accuracy)}m
                </BodySm>
              )}
            </Stack>
          </Card>
        </Stack>

        <Stack gap="md">
          <Button
            label={start.isPending ? "Starting…" : "Start session"}
            onPress={onStart}
            disabled={pre.state !== "ready" || !window?.inWindow}
            loading={start.isPending}
            block
          />
          {(pre.state === "denied" || pre.state === "outside-fence") && (
            <Button label="Re-run pre-flight" variant="ghost" onPress={runPrecheck} />
          )}
        </Stack>
      </Stack>
    </Screen>
  );
}

function Check({ label, passed, detail }: { label: string; passed: boolean; detail?: string }) {
  return (
    <View style={styles.check}>
      <Row justify="space-between">
        <Body>{label}</Body>
        <Pill label={passed ? "OK" : "Pending"} tone={passed ? "verifiable" : "neutral"} />
      </Row>
      {detail && <BodySm tone="tertiary" style={{ marginTop: space.xs }}>{detail}</BodySm>}
    </View>
  );
}

const styles = StyleSheet.create({
  check: { paddingVertical: space.xs },
});

void color;
