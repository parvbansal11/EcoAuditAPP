/**
 * Tiny geometric icons rendered as SVG strokes. No icon font, no
 * external icon library — keeps the bundle small and the visual
 * language consistent with the EcoAudit mark (lines, squares,
 * audit-ledger feel).
 *
 * One color, one stroke weight, sharp ends. If you find yourself
 * reaching for a more "decorative" icon you're probably about to
 * violate the no-stock-illustrations rule from the brand notes.
 */

import Svg, { Rect, Line, Circle, Polyline } from "react-native-svg";

interface Props {
  size?: number;
  color: string;
}

const W = 2;

export function HomeIcon({ size = 20, color }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="3" y="3" width="18" height="18" stroke={color} strokeWidth={W} />
      <Line x1="3" y1="9" x2="21" y2="9" stroke={color} strokeWidth={W} />
      <Line x1="3" y1="15" x2="21" y2="15" stroke={color} strokeWidth={W} />
    </Svg>
  );
}

export function CaptureIcon({ size = 20, color }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="2" y="6" width="20" height="14" stroke={color} strokeWidth={W} />
      <Line x1="8" y1="6" x2="8" y2="3" stroke={color} strokeWidth={W} />
      <Line x1="16" y1="6" x2="16" y2="3" stroke={color} strokeWidth={W} />
      <Line x1="8" y1="3" x2="16" y2="3" stroke={color} strokeWidth={W} />
      <Circle cx="12" cy="13" r="3.5" stroke={color} strokeWidth={W} />
    </Svg>
  );
}

export function VerifyIcon({ size = 20, color }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x="3" y="3" width="18" height="18" stroke={color} strokeWidth={W} />
      <Polyline points="7,12 11,16 17,8" stroke={color} strokeWidth={W} fill="none" />
    </Svg>
  );
}

export function WasteIcon({ size = 20, color }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Line x1="3" y1="6" x2="21" y2="6" stroke={color} strokeWidth={W} />
      <Line x1="9" y1="3" x2="15" y2="3" stroke={color} strokeWidth={W} />
      <Line x1="5" y1="6" x2="6" y2="21" stroke={color} strokeWidth={W} />
      <Line x1="19" y1="6" x2="18" y2="21" stroke={color} strokeWidth={W} />
      <Line x1="6" y1="21" x2="18" y2="21" stroke={color} strokeWidth={W} />
    </Svg>
  );
}

export function LogIcon({ size = 20, color }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Line x1="4" y1="6" x2="20" y2="6" stroke={color} strokeWidth={W} />
      <Line x1="4" y1="12" x2="20" y2="12" stroke={color} strokeWidth={W} />
      <Line x1="4" y1="18" x2="14" y2="18" stroke={color} strokeWidth={W} />
    </Svg>
  );
}

export function PlusIcon({ size = 20, color }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Line x1="12" y1="4" x2="12" y2="20" stroke={color} strokeWidth={W} />
      <Line x1="4" y1="12" x2="20" y2="12" stroke={color} strokeWidth={W} />
    </Svg>
  );
}

export function PinIcon({ size = 20, color }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Circle cx="12" cy="10" r="3" stroke={color} strokeWidth={W} />
      <Polyline points="12,2 12,2 6,10 12,22 18,10" stroke={color} strokeWidth={W} fill="none" />
    </Svg>
  );
}

export function ChevronRightIcon({ size = 20, color }: Props) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Polyline points="9,4 17,12 9,20" stroke={color} strokeWidth={W} fill="none" />
    </Svg>
  );
}
