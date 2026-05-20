/**
 * Button — three variants matching the landing page's button taxonomy.
 *   primary  → green fill (the only attention-directing button on screen)
 *   ghost    → transparent with hairline border
 *   text     → no chrome, underlined for affordance
 *
 * Buttons are sharp by default. Press state is a subtle darken, not a
 * scale or shadow — keeps the interface calm.
 */

import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  View,
  type ViewStyle,
  type PressableStateCallbackType,
} from "react-native";
import Text from "./Text";
import { color, layout, space, type } from "@/theme/tokens";

type Variant = "primary" | "ghost" | "text" | "danger";

interface Props {
  label: string;
  onPress: () => void;
  variant?: Variant;
  loading?: boolean;
  disabled?: boolean;
  /** Stretch to container width. */
  block?: boolean;
  style?: ViewStyle;
}

export default function Button({
  label,
  onPress,
  variant = "primary",
  loading,
  disabled,
  block,
  style,
}: Props) {
  const v = VARIANTS[variant];
  const inactive = disabled || loading;
  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      style={({ pressed }: PressableStateCallbackType) => [
        styles.base,
        { backgroundColor: v.bg, borderColor: v.border },
        v.border ? styles.bordered : null,
        block ? styles.block : null,
        pressed && !inactive && { backgroundColor: v.pressBg },
        inactive && styles.inactive,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={v.fg} />
      ) : (
        <View style={styles.content}>
          <Text
            style={[type.button, { color: v.fg }, variant === "text" && styles.textUnderline]}
          >
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

interface VariantStyle {
  bg: string;
  pressBg: string;
  fg: string;
  border?: string;
}

const VARIANTS: Record<Variant, VariantStyle> = {
  primary: {
    bg: color.green[500],
    pressBg: color.green[700],
    fg: color.ink.inverse,
  },
  ghost: {
    bg: "transparent",
    pressBg: color.surfaceAlt,
    fg: color.ink.primary,
    border: color.border.strong,
  },
  text: {
    bg: "transparent",
    pressBg: "transparent",
    fg: color.green[500],
  },
  danger: {
    bg: color.state.danger,
    pressBg: "#8B0000",
    fg: color.ink.inverse,
  },
};

const styles = StyleSheet.create({
  base: {
    minHeight: layout.tapTarget,
    paddingHorizontal: space["2xl"],
    paddingVertical: space.md,
    justifyContent: "center",
    alignItems: "center",
  },
  bordered: { borderWidth: 1 },
  block: { alignSelf: "stretch" },
  inactive: { opacity: 0.45 },
  content: { flexDirection: "row", alignItems: "center", gap: space.sm },
  textUnderline: { textDecorationLine: "underline" },
});
