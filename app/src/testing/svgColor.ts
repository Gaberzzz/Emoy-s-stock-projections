import { processColor } from 'react-native';

/** react-native-svg stores colours as `{ type: 0, payload: <ARGB int> }`; this reads one back. */
export function svgFill(element: { props: Record<string, unknown> }, prop = 'fill'): unknown {
  const v = element.props[prop] as { payload?: unknown } | string | undefined;
  return typeof v === 'object' && v !== null ? v.payload : v;
}

export function argb(color: string): unknown {
  return processColor(color);
}
