/**
 * Event list for Pillar 1 — Ground Truth Capture.
 *
 * One column, grouped by temporal bucket (Active now / Upcoming /
 * Past). A row is just text — no images, no progress bars; the
 * decoration is a single status pill on the right.
 */

import { useMemo } from "react";
import { useRouter } from "expo-router";
import { View, StyleSheet } from "react-native";

import Screen from "@/ui/Screen";
import { Display, H2, Body, BodySm, Eyebrow } from "@/ui/Text";
import { Stack, Row } from "@/ui/Stack";
import Card from "@/ui/Card";
import Pill from "@/ui/Pill";
import Empty from "@/ui/Empty";
import Divider from "@/ui/Divider";
import { ChevronRightIcon } from "@/ui/Icons";
import { useEvents } from "@/hooks/useEvents";
import { color, space } from "@/theme/tokens";
import type { EventRow } from "@/types/database";

type Bucket = "active" | "upcoming" | "past";

function bucketFor(e: EventRow): Bucket {
  const now = Date.now();
  const start = new Date(e.start_at).getTime();
  const end = new Date(e.end_at).getTime();
  if (now >= start && now <= end) return "active";
  if (start > now) return "upcoming";
  return "past";
}

function EventRowItem({ event, onPress }: { event: EventRow; onPress: () => void }) {
  const start = new Date(event.start_at);
  const when = start.toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
  const bucket = bucketFor(event);
  const pill = bucket === "active"
    ? <Pill label="Active now" tone="verifiable" />
    : bucket === "upcoming"
    ? <Pill label="Upcoming" tone="pending" />
    : <Pill label="Closed" tone="neutral" />;

  return (
    <Card onPress={onPress} padding="lg">
      <Row justify="space-between" align="flex-start">
        <Stack gap="sm" style={{ flex: 1, paddingRight: space.lg }}>
          <Eyebrow tone="tertiary">{event.kind}</Eyebrow>
          <H2>{event.title}</H2>
          <BodySm tone="secondary">{when}</BodySm>
        </Stack>
        <Stack gap="md" align="flex-end">
          {pill}
          <ChevronRightIcon color={color.ink.tertiary} size={16} />
        </Stack>
      </Row>
    </Card>
  );
}

export default function EventsList() {
  const router = useRouter();
  const { data: events, isLoading } = useEvents();

  const grouped = useMemo(() => {
    const buckets: Record<Bucket, EventRow[]> = { active: [], upcoming: [], past: [] };
    (events ?? []).forEach((e) => buckets[bucketFor(e)].push(e));
    return buckets;
  }, [events]);

  const go = (e: EventRow) =>
    router.push({ pathname: "/capture/[id]", params: { id: e.id } });

  return (
    <Screen>
      <Stack gap="3xl">
        <Stack gap="md">
          <Eyebrow>Pillar 1 — Capture</Eyebrow>
          <Display>Verified events.</Display>
          <Body tone="secondary">
            Start a session at the event site. Your location confirms presence;
            your photos become audit evidence.
          </Body>
        </Stack>

        {isLoading ? (
          <Body tone="tertiary">Loading events…</Body>
        ) : (events ?? []).length === 0 ? (
          <Empty message="No events published for your institution yet. Ask your coordinator to publish one." />
        ) : (
          <>
            {grouped.active.length > 0 && (
              <Stack gap="md">
                <Eyebrow tone="gold">Active now</Eyebrow>
                <View style={styles.list}>
                  {grouped.active.map((e) => (
                    <EventRowItem key={e.id} event={e} onPress={() => go(e)} />
                  ))}
                </View>
              </Stack>
            )}

            {grouped.upcoming.length > 0 && (
              <Stack gap="md">
                <Eyebrow>Upcoming</Eyebrow>
                <View style={styles.list}>
                  {grouped.upcoming.map((e) => (
                    <EventRowItem key={e.id} event={e} onPress={() => go(e)} />
                  ))}
                </View>
              </Stack>
            )}

            {grouped.past.length > 0 && (
              <Stack gap="md">
                <Eyebrow tone="tertiary">Past</Eyebrow>
                <View style={styles.list}>
                  {grouped.past.map((e) => (
                    <EventRowItem key={e.id} event={e} onPress={() => go(e)} />
                  ))}
                </View>
                <Divider />
              </Stack>
            )}
          </>
        )}
      </Stack>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.md },
});
