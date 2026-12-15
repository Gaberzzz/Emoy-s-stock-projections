import { useEffect, useState, type ReactNode } from 'react';
import { Animated, View, type LayoutChangeEvent } from 'react-native';
import { Text } from '../components/Text';
import { makeStyles, motion, space, useReducedMotion } from '../theme';

export const DEFAULT_CHART_WIDTH = 320;

/**
 * Shared chart chrome: measures the available width, fades the plot in (≤ 250 ms, off when the
 * phone asks to reduce motion), exposes the chart's text summary to screen readers, and shows
 * the tapped element's exact value in a callout under the plot.
 */
export function ChartFrame({
  summary,
  height,
  plot,
  overlay,
  callout,
  hint = 'Tap the chart to see exact values.',
  footer,
}: {
  summary: string;
  height: number;
  /** The SVG drawing for a given width. */
  plot: (width: number) => ReactNode;
  /** Pressable hit targets drawn above the plot, for a given width. */
  overlay?: (width: number) => ReactNode;
  callout?: string | null;
  hint?: string;
  footer?: ReactNode;
}) {
  const styles = useStyles();
  const [width, setWidth] = useState(DEFAULT_CHART_WIDTH);
  const reduced = useReducedMotion();
  const [opacity] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(opacity, {
      toValue: 1,
      duration: motion(250, reduced),
      useNativeDriver: true,
    }).start();
  }, [opacity, reduced]);

  const onLayout = (e: LayoutChangeEvent) => {
    const w = Math.round(e.nativeEvent.layout.width);
    if (w > 0 && w !== width) setWidth(w);
  };

  return (
    <View style={styles.wrap}>
      <View onLayout={onLayout} style={{ height }}>
        <Animated.View
          style={{ opacity }}
          accessible
          accessibilityRole="image"
          accessibilityLabel={summary}
        >
          {plot(width)}
        </Animated.View>
        {overlay ? <View style={styles.overlay}>{overlay(width)}</View> : null}
      </View>
      <Text style={styles.callout} testID="chart-callout" accessibilityLiveRegion="polite">
        {callout ?? hint}
      </Text>
      {footer}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  wrap: {
    backgroundColor: t.chart.surface,
    borderRadius: 12,
    padding: space.md,
    borderWidth: 1,
    borderColor: t.colors.border,
  },
  overlay: { position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 },
  callout: { marginTop: space.sm, color: t.colors.text, fontSize: 14, minHeight: 20 },
}));
