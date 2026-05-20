/**
 * Pillar 4 — Continuous Logging.
 *
 * Reverse-chronological feed of every audit_log row visible to the
 * caller (RLS scopes this to their own actions, or to all actions
 * in their institution if their role is auditor or coordinator).
 *
 * One row per entry. Dense, ledger-like. No icons, no decoration.
 * This is what a BRSR / NIRF export feels like.
 */

import { FlatList, RefreshControl, StyleSheet, View } from "react-native";

import Screen from "@/ui/Screen";
import { Display, Body, BodySm, Eyebrow } from "@/ui/Text";
import { Stack } from "@/ui/Stack";
import Empty from "@/ui/Empty";
import { useAuditLog } from "@/hooks/useAuditLog";
import { color, space } from "@/theme/tokens";
import { auditActionLabel, auditEntityLabel } from "@/lib/labels";
import type { AuditEntry } from "@/types/database";

export default function AuditLog() {
  const { data, isLoading, isRefetching, refetch, fetchNextPage, hasNextPage } = useAuditLog();
  const rows: AuditEntry[] = data?.pages.flat() ?? [];

  return (
    <Screen scroll={false} edgeToEdge>
      <View style={styles.header}>
        <Stack gap="md">
          <Eyebrow>Pillar 4 — Log</Eyebrow>
          <Display>Audit trail.</Display>
          <Body tone="secondary">
            Every verified action, in order. This is the source of truth for
            BRSR Core, NIRF, NAAC and SWM 2026 evidence exports.
          </Body>
        </Stack>
      </View>

      <FlatList
        data={rows}
        keyExtractor={(r) => r.id.toString()}
        renderItem={({ item }) => <Row entry={item} />}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          isLoading ? null : <Empty message="No activity yet. Start a session to see it appear here." />
        }
        onEndReached={() => {
          if (hasNextPage) void fetchNextPage();
        }}
        onEndReachedThreshold={0.4}
        refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
      />
    </Screen>
  );
}

function Row({ entry }: { entry: AuditEntry }) {
  const when = new Date(entry.created_at);
  return (
    <View style={styles.row}>
      <View style={{ flex: 1 }}>
        <Body>{auditActionLabel(entry.action)}</Body>
        <BodySm tone="tertiary">{auditEntityLabel(entry)}</BodySm>
      </View>
      <BodySm tone="tertiary" align="right">
        {when.toLocaleString([], { dateStyle: "short", timeStyle: "short" })}
      </BodySm>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: space["2xl"],
    paddingTop: space.lg,
    paddingBottom: space.xl,
    borderBottomWidth: 1,
    borderBottomColor: color.border.hairline,
    backgroundColor: color.bg,
  },
  listContent: { paddingBottom: space["6xl"] },
  row: {
    paddingVertical: space.md,
    paddingHorizontal: space["2xl"],
    flexDirection: "row",
    alignItems: "center",
    gap: space.lg,
  },
  sep: { height: 1, backgroundColor: color.border.hairline, marginHorizontal: space["2xl"] },
});
