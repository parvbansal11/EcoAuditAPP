/**
 * Pill — a small status tag. Pulled directly from the landing page's
 * acceptance/risk classes so the language stays consistent across
 * marketing and product (Verifiable, Audit-ready, Pending, Rejected).
 */

import { View, StyleSheet } from "react-native";
import Text from "./Text";
import { color, radius, space } from "@/theme/tokens";

type Tone = "verifiable" | "pending" | "rejected" | "neutral";

interface Props {
  label: string;
  tone?: Tone;
}

const PALETTE: Record<Tone, { bg: string; fg: string }> = {
  verifiable: { bg: color.pill.verifiableBg, fg: color.pill.verifiableFg },
  pending:    { bg: color.pill.pendingBg,    fg: color.pill.pendingFg    },
  rejected:   { bg: color.pill.rejectedBg,   fg: color.pill.rejectedFg   },
  neutral:    { bg: color.pill.neutralBg,    fg: color.pill.neutralFg    },
};

export default function Pill({ label, tone = "neutral" }: Props) {
  const { bg, fg } = PALETTE[tone];
  return (
    <View style={[styles.pill, { backgroundColor: bg }]}>
      <Text variant="micro" style={{ color: fg }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: "flex-start",
    paddingHorizontal: space.sm,
    paddingVertical: 3,
    borderRadius: radius.none,
  },
});
