/**
 * Design tokens mirrored from `tailwind.config.ts` + `app/globals.css`.
 * CSS remains the source of truth for rendering; this module exposes the
 * same values to TypeScript (e.g. canvas/SVG code) without duplicating
 * look-and-feel decisions across components.
 */
export const colors = {
  background: "#0c0d0c",
  foreground: "#ecede8",
  primary: "#9dff3a",
  primaryForeground: "#10130d",
  accent: "#9dff3a",
  border: "#262a26",
  line: "#232723",
  ink: "#0c0d0c",
  paper: "#efede7",
} as const;

export const fonts = {
  sans: "var(--font-sans)",
  mono: "var(--font-mono)",
  display: "var(--font-display)",
} as const;

export const breakpoints = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  "2xl": 1536,
} as const;

export const easing = {
  outExpo: [0.16, 1, 0.3, 1] as const,
  smooth: [0.25, 0.1, 0.25, 1] as const,
};
