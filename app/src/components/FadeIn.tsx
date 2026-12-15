import { useEffect, useState, type ReactNode } from 'react';
import { Animated } from 'react-native';
import { motion, useReducedMotion } from '../theme';

/**
 * Fades its children in when mounted (002 FR-003). Give it a `key` to replay the fade, e.g. on a
 * tab change. Instant when the phone asks to reduce motion.
 */
export function FadeIn({ children, duration = 180 }: { children: ReactNode; duration?: number }) {
  const reduced = useReducedMotion();
  const [opacity] = useState(() => new Animated.Value(reduced ? 1 : 0));
  useEffect(() => {
    Animated.timing(opacity, {
      toValue: 1,
      duration: motion(duration, reduced),
      useNativeDriver: true,
    }).start();
  }, [opacity, duration, reduced]);
  return <Animated.View style={{ opacity }}>{children}</Animated.View>;
}
