/**
 * Screen — top-level wrapper for every authed screen. Owns:
 *   • SafeAreaView with theme background
 *   • Status bar style
 *   • Horizontal page padding
 *   • Optional ScrollView with comfortable bottom inset
 *
 * Notion-style discipline: one column, generous breathing room,
 * no chrome beyond what the content needs.
 */

import type { ReactNode } from "react";
import { ScrollView, View, StyleSheet, type ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { color, layout, space } from "@/theme/tokens";

interface Props {
  children: ReactNode;
  scroll?: boolean;
  /** Background override. Defaults to the warm cream. */
  bg?: string;
  /** Remove horizontal padding — useful for full-bleed lists. */
  edgeToEdge?: boolean;
  style?: ViewStyle;
}

export default function Screen({
  children,
  scroll = true,
  bg = color.bg,
  edgeToEdge = false,
  style,
}: Props) {
  const padding = edgeToEdge
    ? undefined
    : { paddingHorizontal: layout.screenPaddingH };

  const inner = (
    <View style={[styles.inner, padding, style]}>{children}</View>
  );

  return (
    <SafeAreaView edges={["top", "left", "right"]} style={[styles.root, { backgroundColor: bg }]}>
      <StatusBar style="dark" />
      {scroll ? (
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            padding,
            { paddingBottom: space["6xl"] },
            style,
          ]}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      ) : (
        inner
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  inner: { flex: 1, paddingTop: space.lg },
  scrollContent: { paddingTop: space.lg, flexGrow: 1 },
});
