/**
 * Typed text primitive. Picks a style from the `type` ramp, applies
 * an ink color from `color.ink.*`, lets caller pass through anything
 * else they need (RN `TextProps` is preserved).
 *
 * Why not styled-components / restyle: we want zero extra deps and
 * fast cold start on cheap Android devices the field will run on.
 */

import type { TextProps as RNTextProps, TextStyle } from "react-native";
import { Text as RNText, StyleSheet } from "react-native";
import { color, type as typeRamp } from "@/theme/tokens";

type Variant = keyof typeof typeRamp;
type Tone =
  | "primary"
  | "secondary"
  | "tertiary"
  | "quaternary"
  | "inverse"
  | "inverseDim"
  | "accent"
  | "gold"
  | "danger";

interface Props extends RNTextProps {
  variant?: Variant;
  tone?: Tone;
  /** Override alignment. */
  align?: TextStyle["textAlign"];
  /** Trim to N lines with ellipsis. */
  numberOfLines?: number;
}

const toneColor: Record<Tone, string> = {
  primary: color.ink.primary,
  secondary: color.ink.secondary,
  tertiary: color.ink.tertiary,
  quaternary: color.ink.quaternary,
  inverse: color.ink.inverse,
  inverseDim: color.ink.inverseDim,
  accent: color.green[500],
  gold: color.gold[500],
  danger: color.state.danger,
};

export default function Text({
  variant = "body",
  tone = "primary",
  align,
  style,
  ...rest
}: Props) {
  return (
    <RNText
      {...rest}
      style={[
        typeRamp[variant],
        { color: toneColor[tone] },
        align && { textAlign: align },
        style,
      ]}
    />
  );
}

/**
 * Convenience exports for the most common combinations — keeps screen
 * code short and intent obvious.
 */

export const Display = (p: Omit<Props, "variant">) => <Text variant="display" {...p} />;
export const H1 = (p: Omit<Props, "variant">) => <Text variant="h1" {...p} />;
export const H2 = (p: Omit<Props, "variant">) => <Text variant="h2" {...p} />;
export const Body = (p: Omit<Props, "variant">) => <Text variant="body" {...p} />;
export const BodySm = (p: Omit<Props, "variant">) => <Text variant="bodySm" {...p} />;
export const Mono = (p: Omit<Props, "variant">) => <Text variant="mono" {...p} />;

/** Dense uppercase micro-label — used as eyebrows and section captions. */
export const Eyebrow = ({ tone = "gold", ...p }: Omit<Props, "variant">) => (
  <Text variant="micro" tone={tone} {...p} />
);

// silence unused style warnings if extended later
StyleSheet.create({});
