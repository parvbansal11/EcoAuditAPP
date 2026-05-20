/**
 * Card — block surface with a hairline border. No shadows, no rounded
 * corners by default (matches the dense, ledger-like landing page).
 *
 * Pressable variant gives a Notion-style subtle background tint on
 * press, nothing more.
 */

import type { ReactNode } from "react";
import {
  Pressable,
  View,
  StyleSheet,
  type ViewStyle,
  type PressableStateCallbackType,
} from "react-native";
import { color, radius, space } from "@/theme/tokens";

interface Props {
  children: ReactNode;
  onPress?: () => void;
  /** Apply a 4px radius. Default 0 (sharp). */
  rounded?: boolean;
  /** Use the contrasting cream-darker background. */
  alt?: boolean;
  padding?: keyof typeof space;
  style?: ViewStyle;
}

export default function Card({
  children,
  onPress,
  rounded,
  alt,
  padding = "lg",
  style,
}: Props) {
  const base: ViewStyle = {
    backgroundColor: alt ? color.surfaceAlt : color.surface,
    borderWidth: 1,
    borderColor: color.border.strong,
    borderRadius: rounded ? radius.sm : radius.none,
    padding: space[padding],
  };

  if (!onPress) return <View style={[base, style]}>{children}</View>;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }: PressableStateCallbackType) => [
        base,
        pressed && styles.pressed,
        style,
      ]}
      android_ripple={{ color: "rgba(0,0,0,0.05)" }}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: { backgroundColor: color.surfaceAlt, opacity: 0.96 },
});
