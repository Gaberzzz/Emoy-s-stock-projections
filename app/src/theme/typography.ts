/**
 * Type scale (002 research R4, FR-001). One family (Inter) in four weights; each weight is its
 * own font file, so weight is chosen by family name rather than `fontWeight` (which Android
 * ignores for custom fonts).
 */
import type { TextStyle } from 'react-native';

export const fonts = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

/** The Inter family for a CSS-style weight. */
export function fontForWeight(weight: TextStyle['fontWeight']): string {
  const w = typeof weight === 'number' ? weight : Number.parseInt(String(weight ?? '400'), 10);
  if (weight === 'bold' || w >= 700) return fonts.bold;
  if (w >= 600) return fonts.semibold;
  if (w >= 500) return fonts.medium;
  return fonts.regular;
}

export type TextVariant =
  'title' | 'heading' | 'body' | 'bodyStrong' | 'caption' | 'label' | 'number';

export const typeScale: Record<TextVariant, TextStyle> = {
  title: { fontSize: 22, lineHeight: 28, fontWeight: '700' },
  heading: { fontSize: 17, lineHeight: 22, fontWeight: '600' },
  body: { fontSize: 15, lineHeight: 20, fontWeight: '400' },
  bodyStrong: { fontSize: 15, lineHeight: 20, fontWeight: '600' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '400' },
  label: { fontSize: 13, lineHeight: 18, fontWeight: '600' },
  number: { fontSize: 15, lineHeight: 20, fontWeight: '600', fontVariant: ['tabular-nums'] },
};
