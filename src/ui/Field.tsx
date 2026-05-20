/**
 * Field — labelled text input. The label uses the dense uppercase
 * micro style; the input itself is a calm Notion-style box with a
 * 1px hairline that warms to green on focus.
 */

import { useState } from "react";
import {
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from "react-native";
import { Eyebrow } from "./Text";
import { color, radius, space, type } from "@/theme/tokens";

interface Props extends TextInputProps {
  label: string;
  error?: string;
  hint?: string;
  containerStyle?: ViewStyle;
}

export default function Field({
  label,
  error,
  hint,
  containerStyle,
  onFocus,
  onBlur,
  ...input
}: Props) {
  const [focused, setFocused] = useState(false);
  const borderColor = error
    ? color.state.danger
    : focused
    ? color.green[500]
    : color.border.strong;

  return (
    <View style={[styles.container, containerStyle]}>
      <Eyebrow tone="secondary" style={styles.label}>{label}</Eyebrow>
      <TextInput
        {...input}
        placeholderTextColor={color.ink.quaternary}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[
          styles.input,
          type.body,
          { borderColor, color: color.ink.primary, backgroundColor: color.surface },
          focused && styles.focusShadow,
          input.multiline && styles.multiline,
        ]}
      />
      {error ? (
        <Eyebrow tone="danger" style={styles.foot}>{error}</Eyebrow>
      ) : hint ? (
        <Eyebrow tone="tertiary" style={styles.foot}>{hint}</Eyebrow>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: space.sm },
  label: { },
  input: {
    borderWidth: 1,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    borderRadius: radius.none,
    minHeight: 44,
  },
  multiline: { minHeight: 110, textAlignVertical: "top", paddingTop: space.md },
  focusShadow: {
    // Soft focus halo without a heavy shadow
    shadowColor: color.green[500],
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 4,
    elevation: 0,
  },
  foot: { marginTop: space.xs },
});
