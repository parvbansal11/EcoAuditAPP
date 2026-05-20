/**
 * Single-pixel hairline divider. Defaults to Notion-soft (rgba(0,0,0,0.07));
 * pass `tone="strong"` for the heavier #D8D3C8 used on key sections.
 */

import { View } from "react-native";
import { color, space } from "@/theme/tokens";

interface Props {
  tone?: "hairline" | "soft" | "strong" | "onDark";
  inset?: keyof typeof space;
}

export default function Divider({ tone = "hairline", inset }: Props) {
  const insetH = inset ? space[inset] : 0;
  return (
    <View
      style={{
        height: 1,
        backgroundColor: color.border[tone],
        marginHorizontal: insetH,
      }}
    />
  );
}
