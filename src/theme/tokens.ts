/**
 * Design tokens — single source of truth for color / space / type / radius.
 *
 * Two influences:
 *   • EcoAudit landing page: warm cream background, EcoAudit green accent,
 *     gold detail, Playfair Display + IBM Plex Sans, squared-off geometry.
 *   • Notion mobile: calm 4-level ink hierarchy, 1px hairline borders,
 *     content-first chrome, no shadows except for overlays.
 *
 * One accent color discipline carries over from the marketing site:
 * the only color used to direct attention is `green.500`. Gold is for
 * eyebrows and a single accent stroke in the logo, nothing else.
 */

export const color = {
  // Surfaces
  bg:        "#F7F4EE",  // page background (warm cream)
  surface:   "#FFFFFF",  // cards / sheets
  surfaceAlt:"#EFECE3",  // contrasting block
  surfaceDk: "#0C1A0E",  // dark sections (deep forest)

  // Ink — Notion-style 4 levels
  ink: {
    primary:    "#1A1A1A",
    secondary:  "#5C5C54",
    tertiary:   "#8C8A80",
    quaternary: "#B5B0A4",
    inverse:    "#FFFFFF",
    inverseDim: "rgba(255,255,255,0.62)",
  },

  // Borders
  border: {
    hairline: "rgba(0,0,0,0.07)",      // Notion-style subtle
    soft:     "#E5E0D5",
    strong:   "#D8D3C8",
    onDark:   "rgba(255,255,255,0.09)",
  },

  // Brand
  green: {
    50:  "#E3F4EA",
    100: "#C7E8D2",
    500: "#1A5C2E",   // primary accent
    600: "#236837",   // hover
    700: "#144A26",   // pressed
    onDark: "#6FCF97",
  },
  gold: {
    500: "#B8860B",
    bg:  "rgba(184,134,11,0.15)",
  },

  // Semantic
  state: {
    success: "#2C7A3A",
    warning: "#C97F00",
    danger:  "#C0392B",
    severe:  "#8B0000",
  },

  // Status pill backgrounds (mirrors landing-page acceptance classes)
  pill: {
    verifiableBg: "#E3F4EA",
    verifiableFg: "#1A5C2E",
    pendingBg:    "rgba(184,134,11,0.15)",
    pendingFg:    "#B8860B",
    rejectedBg:   "rgba(192,57,43,0.10)",
    rejectedFg:   "#C0392B",
    neutralBg:    "rgba(0,0,0,0.05)",
    neutralFg:    "#5C5C54",
  },
} as const;

/**
 * 4px grid. Keep names short — these are typed a lot.
 *   xs = 4   sm = 8   md = 12   lg = 16   xl = 20   2xl = 24
 *   3xl = 32  4xl = 40   5xl = 48   6xl = 64
 */
export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 40,
  "5xl": 48,
  "6xl": 64,
} as const;

export const radius = {
  none: 0,
  sm: 4,
  md: 6,
  lg: 8,
  pill: 999,
} as const;

export const font = {
  serif: "PlayfairDisplay_700Bold",
  serifRegular: "PlayfairDisplay_400Regular",
  serifBlack: "PlayfairDisplay_900Black",
  sans: "IBMPlexSans_400Regular",
  sansMedium: "IBMPlexSans_500Medium",
  sansSemibold: "IBMPlexSans_600SemiBold",
  sansLight: "IBMPlexSans_300Light",
} as const;

/**
 * Type ramp. Calm Notion-style sizing; serif reserved for headings
 * and brand. The eyebrow style is the dense uppercase micro-label
 * carried over from the marketing site.
 */
export const type = {
  display: { fontFamily: font.serifBlack, fontSize: 32, lineHeight: 38, letterSpacing: -0.4 },
  h1:      { fontFamily: font.serif, fontSize: 24, lineHeight: 30, letterSpacing: -0.3 },
  h2:      { fontFamily: font.serif, fontSize: 18, lineHeight: 24, letterSpacing: -0.2 },
  body:    { fontFamily: font.sans,  fontSize: 15, lineHeight: 22 },
  bodySm:  { fontFamily: font.sans,  fontSize: 13, lineHeight: 19 },
  micro:   { fontFamily: font.sansMedium, fontSize: 11, lineHeight: 14, letterSpacing: 1.6, textTransform: "uppercase" as const },
  button:  { fontFamily: font.sansMedium, fontSize: 14, lineHeight: 18, letterSpacing: 0.4 },
  mono:    { fontFamily: "Menlo", fontSize: 12, lineHeight: 16 },
} as const;

export const layout = {
  screenPaddingH: space["2xl"],   // 24
  blockPaddingV:  space.lg,       // 16
  rowHeight:      52,
  tapTarget:      44,             // iOS HIG minimum
} as const;

export type Color = typeof color;
export type Space = typeof space;
export type Radius = typeof radius;
export type Font = typeof font;
export type Type = typeof type;
