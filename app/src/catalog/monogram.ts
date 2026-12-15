import type { StockIcon } from '../domain/types';
import { ICON_COLORS } from './iconOptions';

/** Up to two letters for a placeholder badge: "Keel Holdings" → "KH", "KEEL" → "KE". */
export function monogramText(name: string): string {
  const words = name
    .trim()
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean);
  if (words.length === 0) return '?';
  if (words.length === 1) return words[0]!.slice(0, 2).toUpperCase();
  return (words[0]![0]! + words[1]![0]!).toUpperCase();
}

/** A stable color for a name, so the same stock always gets the same badge. */
export function monogramColor(name: string): string {
  let h = 0;
  for (const ch of name.trim().toUpperCase()) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return ICON_COLORS[h % ICON_COLORS.length]!;
}

export function monogramFor(name: string): Extract<StockIcon, { kind: 'monogram' }> {
  return { kind: 'monogram', text: monogramText(name), color: monogramColor(name) };
}
