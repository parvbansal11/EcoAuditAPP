/**
 * EcoAuditLogo — same mark + wordmark used on the marketing site,
 * rendered for React Native via react-native-svg. Three horizontal
 * strokes inside a square, with the bottom stroke picked out in gold.
 */

import Svg, { Rect, Line } from "react-native-svg";
import { View, StyleSheet } from "react-native";
import Text from "./Text";
import { color, font, space } from "@/theme/tokens";

interface Props {
  size?: number;
  variant?: "lockup" | "mark";
  /** Override mark color. Defaults to green. */
  markColor?: string;
  /** Override wordmark color. Defaults to green. */
  textColor?: string;
}

export default function Logo({
  size = 28,
  variant = "lockup",
  markColor = color.green[500],
  textColor = color.green[500],
}: Props) {
  const mark = (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Rect x="1.5" y="1.5" width="29" height="29" stroke={markColor} strokeWidth="2.5" fill="none" />
      <Line x1="8" y1="10" x2="24" y2="10" stroke={markColor} strokeWidth="2.2" />
      <Line x1="8" y1="16" x2="20" y2="16" stroke={markColor} strokeWidth="2.2" />
      <Line x1="8" y1="22" x2="24" y2="22" stroke={color.gold[500]} strokeWidth="2.2" />
    </Svg>
  );

  if (variant === "mark") return mark;

  return (
    <View style={styles.lockup}>
      {mark}
      <Text
        style={{
          fontFamily: font.serif,
          fontSize: Math.round(size * 0.78),
          color: textColor,
        }}
      >
        EcoAudit
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  lockup: { flexDirection: "row", alignItems: "center", gap: space.sm },
});
