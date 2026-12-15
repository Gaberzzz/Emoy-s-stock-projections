/**
 * Motion helpers (002 research R5). All animations go through `motion()` so the phone's
 * reduce-motion setting turns them off (FR-003).
 */
import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/** True when the phone asks apps to reduce motion. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => {
        if (active) setReduced(v);
      })
      .catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => {
      active = false;
      sub.remove();
    };
  }, []);
  return reduced;
}

/** A duration in ms, or 0 when motion is reduced. */
export function motion(ms: number, reduced: boolean): number {
  return reduced ? 0 : ms;
}
