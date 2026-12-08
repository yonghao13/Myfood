import type { TextStyle, ViewStyle } from 'react-native';
import type { Severity } from '../domain/additives/types';
import type { ScoreBand } from '../domain/scoring/types';

/**
 * The single source of design truth. Screens and components must not hardcode a colour, a font
 * size, a radius or a gap — they compose these tokens instead, so a restyle happens here and
 * nowhere else. Presentation only: nothing in this file affects scoring or data.
 *
 * Values follow the "Organic" design system in the MyFood design handoff: a cream-and-sand
 * ground, a terracotta accent, a sage second accent, Caprasimo over Figtree.
 */

export const palette = {
  /** Page ground. */
  background: '#f5ead8',
  /** Tinted card fill (the design system's `--color-surface`). */
  surface: '#ebddc5',
  /** Lifted cream — flag cards, the score dial's centre, dialogs. */
  surfaceRaised: '#fffaf0',
  /** Lightest warm neutral — list rows and quiet confirmation cards. */
  surfaceSoft: '#f9f4ed',
  /** Caveat cards: coverage note, disclaimer. */
  notice: '#f3ead9',
  noticeBorder: '#e4d3b8',

  text: '#201e1d',
  /** Paragraph text: a touch softer than headings. */
  textBody: '#3a352e',
  textSecondary: '#474238',
  textMuted: '#645c50',
  textFaint: '#82796a',
  textSubtle: '#a19786',
  onAccent: '#ffffff',

  border: '#dcd3c4',
  divider: '#eee7db',
  pressOverlay: 'rgba(32, 30, 29, 0.06)',
  pressOverlayStrong: 'rgba(32, 30, 29, 0.12)',

  /** Terracotta. At base strength it is for icons and chrome, not body text (3:1 on the ground). */
  accent: '#c67139',
  /** Accent-700: primary buttons, the wordmark, links, kickers. */
  primary: '#8c491a',
  primaryPressed: '#5c2f11',
  primarySoft: '#fff2eb',
  primaryTint: '#ffe1d0',

  /** Sage — the second voice: secondary actions, checkmarks, info icons. */
  sage: '#7a8a5e',
  sageStrong: '#56633f',
  sageDeep: '#3d472b',
  sageSoft: '#f0fae1',
  sageBorder: '#a9b78e',

  /** Camera chrome is deliberately not themed: it is an OS-level surface. */
  cameraBackground: '#1c1a17',
  cameraControl: 'rgba(0, 0, 0, 0.35)',
  cameraControlPressed: 'rgba(0, 0, 0, 0.5)',
  cameraDim: 'rgba(0, 0, 0, 0.35)',
  onCamera: '#f5ead8',
  onCameraMuted: '#c9c0b1',
  cameraLink: '#ffc6a5',
  torchGlow: '#f9d97a',

  /** Modal backdrop. */
  scrim: 'rgba(0, 0, 0, 0.5)',

  /** Band and severity colours are fixed across screens and are never shown without a label. */
  good: '#2e7d32',
  caution: '#f9a825',
  avoid: '#c62828',
  avoidPressed: '#a82121',
  lowConcern: '#a9762f',
  unverified: '#8f8575',
};

/**
 * `hex` mixed toward white. The design derives every soft tint this way (`color-mix(… N%, white)`),
 * so a new band or severity colour needs no second hand-picked token.
 */
export function tint(hex: string, amount: number): string {
  const value = parseInt(hex.slice(1), 16);
  const mix = (channel: number) => Math.round(channel * amount + 255 * (1 - amount));
  const r = mix((value >> 16) & 0xff);
  const g = mix((value >> 8) & 0xff);
  const b = mix(value & 0xff);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  /** Horizontal page margin used by every screen in the handoff. */
  screen: 18,
};

export const radii = {
  sm: 8,
  md: 16,
  lg: 20,
  xl: 24,
  xxl: 28,
  pill: 999,
};

/**
 * Font family names as registered by `useFonts` in App.tsx. On Android a custom family does not
 * pick a weight from `fontWeight`, so every weight is its own family and type tokens name one
 * directly instead of setting `fontWeight`.
 */
export const fonts = {
  display: 'Caprasimo_400Regular',
  regular: 'Figtree_400Regular',
  semibold: 'Figtree_600SemiBold',
  bold: 'Figtree_700Bold',
  extrabold: 'Figtree_800ExtraBold',
  mono: 'monospace',
};

/**
 * Type scale. Every size carries its own line height so text stays legible when the user has
 * scaled their system font up — nothing in the app sets a fixed height around text.
 */
export const type = {
  /** Caprasimo — the wordmark and nothing else that is small. */
  wordmark: { fontFamily: fonts.display, fontSize: 22, lineHeight: 28 },
  scoreNumber: { fontFamily: fonts.extrabold, fontSize: 38, lineHeight: 42 },
  heading: { fontFamily: fonts.bold, fontSize: 19, lineHeight: 25 },
  title: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 22 },
  bodyLarge: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22 },
  body: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 22 },
  bodyStrong: { fontFamily: fonts.semibold, fontSize: 14.5, lineHeight: 20 },
  bodySmall: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19 },
  label: { fontFamily: fonts.bold, fontSize: 14, lineHeight: 18 },
  caption: { fontFamily: fonts.regular, fontSize: 12, lineHeight: 17 },
  captionSmall: { fontFamily: fonts.regular, fontSize: 11, lineHeight: 15 },
  footnote: { fontFamily: fonts.regular, fontSize: 10.5, lineHeight: 15 },
  /** Section headers: "FLAGGED INGREDIENTS". */
  overline: { fontFamily: fonts.bold, fontSize: 13, lineHeight: 18, letterSpacing: 0.65, textTransform: 'uppercase' },
  /** Card kickers: "WHY TRUST MYFOOD". */
  kicker: { fontFamily: fonts.bold, fontSize: 11.5, lineHeight: 16, letterSpacing: 0.9, textTransform: 'uppercase' },
  pill: { fontFamily: fonts.bold, fontSize: 11, lineHeight: 14 },
} satisfies Record<string, TextStyle>;

/** Soft, ink-tinted elevation tuned to the cream ground. */
export const shadows = {
  sm: {
    shadowColor: '#2e2b25',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.14,
    shadowRadius: 2,
    elevation: 1,
  },
  md: {
    shadowColor: '#2e2b25',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 4,
  },
} satisfies Record<string, ViewStyle>;

/** Minimum interactive height, per the accessibility constraint in the brief (section 14). */
export const HIT_SIZE = 48;

/** Icons are Lucide-style at a heavier stroke, for the rounder look the design system asks for. */
export const ICON_STROKE = 2.75;

export const bandPresentation: Record<ScoreBand, { color: string; tint: string; label: string }> = {
  good: { color: palette.good, tint: tint(palette.good, 0.16), label: 'Good' },
  caution: { color: palette.caution, tint: tint(palette.caution, 0.16), label: 'Caution' },
  avoid: { color: palette.avoid, tint: tint(palette.avoid, 0.16), label: 'Avoid' },
};

export const severityPresentation: Record<Severity, { color: string; label: string }> = {
  high: { color: palette.avoid, label: 'High concern' },
  moderate: { color: palette.caution, label: 'Moderate concern' },
  low: { color: palette.lowConcern, label: 'Low concern' },
  unverified: { color: palette.unverified, label: 'Unverified' },
};
