/**
 * Stack / Row — tiny layout helpers so screens don't carry a forest
 * of explicit `marginBottom` props. Pass a gap from the space scale
 * and children get spaced consistently.
 */

import type { ReactNode } from "react";
import { View, type ViewStyle } from "react-native";
import { space, type Space } from "@/theme/tokens";

type Gap = keyof Space;

interface Props {
  children: ReactNode;
  gap?: Gap;
  align?: ViewStyle["alignItems"];
  justify?: ViewStyle["justifyContent"];
  style?: ViewStyle;
}

export function Stack({ children, gap = "md", align, justify, style }: Props) {
  return (
    <View
      style={[
        { gap: space[gap], alignItems: align, justifyContent: justify },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Row({ children, gap = "sm", align = "center", justify, style }: Props) {
  return (
    <View
      style={[
        { flexDirection: "row", gap: space[gap], alignItems: align, justifyContent: justify },
        style,
      ]}
    >
      {children}
    </View>
  );
}
