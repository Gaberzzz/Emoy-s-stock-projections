/**
 * Web-address rules for live-chart links (002 contracts/stock-catalog.md "Link rules").
 * Only http(s) links with a real host are allowed, so a link can never run script or open a
 * local file or another app's private scheme.
 */
import { LIMITS } from './types';

export const URL_ERROR = 'Enter a web address that starts with https://';

/** Returns null when the text is an acceptable link, otherwise a user-facing message. */
export function validateUrl(text: string): string | null {
  const value = text.trim();
  if (value.length === 0 || value.length > LIMITS.urlMax) return URL_ERROR;
  if (!/^https?:\/\//i.test(value)) return URL_ERROR;
  let host: string;
  try {
    host = new URL(value).hostname;
  } catch {
    return URL_ERROR;
  }
  if (!host || !host.includes('.') || host.startsWith('.') || host.endsWith('.')) return URL_ERROR;
  return null;
}
