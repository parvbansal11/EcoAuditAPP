/**
 * Empty state. Used when a list has no rows yet. Calm and quiet —
 * Notion-style, no illustrations, just a single sentence in tertiary
 * ink with optional action.
 */

import { View, StyleSheet } from "react-native";
import { Body, Eyebrow } from "./Text";
import Button from "./Button";
import { space } from "@/theme/tokens";

interface Props {
  eyebrow?: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export default function Empty({ eyebrow, message, actionLabel, onAction }: Props) {
  return (
    <View style={styles.wrap}>
      {eyebrow && <Eyebrow tone="tertiary">{eyebrow}</Eyebrow>}
      <Body tone="tertiary" align="center" style={styles.msg}>{message}</Body>
      {actionLabel && onAction && (
        <Button label={actionLabel} variant="ghost" onPress={onAction} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: space["5xl"],
    gap: space.lg,
  },
  msg: { maxWidth: 280 },
});
