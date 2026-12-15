import { View } from 'react-native';
import { Text } from '../components/Text';
import { BAND_LABEL } from '../domain/bandText';
import { round2 } from '../format/format';
import { makeStyles, space, type Band, useTheme } from '../theme';

/** Which band a value falls in: the number of thresholds it reaches (same rule as the engine). */
export function bandIndex(value: number, thresholds: readonly number[]): number {
  const r = round2(value);
  return thresholds.filter((t) => r >= round2(t)).length;
}

function rangeText(k: number, thresholds: readonly number[], fmt: (v: number) => string): string {
  if (k === 0) return `below ${fmt(thresholds[0]!)}`;
  if (k === thresholds.length) return `${fmt(thresholds[k - 1]!)} or more`;
  return `${fmt(thresholds[k - 1]!)} to ${fmt(thresholds[k]!)}`;
}

const trim = (v: number) => String(round2(v));

/**
 * A horizontal "level" ladder: the band ranges laid end to end, with a marker at the value
 * (002 research R2). Used to explain a tapped Classification or To Play cell.
 */
export function LevelGauge({
  value,
  valueText,
  thresholds,
  bands,
  title,
  min,
  formatThreshold = trim,
}: {
  value: number | null;
  valueText: string;
  thresholds: number[];
  bands: Band[];
  title: string;
  /** Lowest value on the ladder (e.g. 0 for M); by default it fits the value. */
  min?: number;
  formatThreshold?: (v: number) => string;
}) {
  const t = useTheme();
  const styles = useStyles();
  const first = thresholds[0]!;
  const last = thresholds[thresholds.length - 1]!;
  const span = last - first || Math.abs(first) || 1;
  const lo = Math.min(min ?? first - span * 0.4, value ?? Infinity);
  const hi = Math.max(last + span * 0.4, value ?? -Infinity);
  const pct = (v: number) => ((v - lo) / (hi - lo)) * 100;
  const edges = [lo, ...thresholds, hi];

  const k = value === null ? null : bandIndex(value, thresholds);
  const label =
    value === null || k === null
      ? `${title}: ${valueText}`
      : `${title}: ${valueText}, in ${BAND_LABEL[bands[k]!]} (${rangeText(k, thresholds, formatThreshold)})`;

  return (
    <View style={styles.wrap} accessible accessibilityLabel={label}>
      <Text style={styles.title}>
        {title}: <Text style={styles.value}>{valueText}</Text>
        {k !== null ? ` · ${BAND_LABEL[bands[k]!]}` : ''}
      </Text>
      <View style={styles.bar}>
        {bands.map((b, i) => (
          <View
            key={b}
            testID={`level-${b}`}
            style={{
              flex: Math.max(edges[i + 1]! - edges[i]!, 0.0001),
              backgroundColor: t.band[b].bg,
              opacity: k === null || k === i ? 1 : 0.45,
            }}
          />
        ))}
        {value !== null ? (
          <View
            style={[styles.marker, { left: `${pct(value)}%`, backgroundColor: t.colors.text }]}
          />
        ) : null}
      </View>
      <View style={styles.ticks}>
        {thresholds.map((th) => (
          <Text key={th} style={[styles.tick, { left: `${pct(th)}%` }]}>
            {formatThreshold(th)}
          </Text>
        ))}
      </View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  wrap: {
    marginTop: space.md,
    padding: space.md,
    borderRadius: 12,
    backgroundColor: t.chart.surface,
    borderWidth: 1,
    borderColor: t.colors.border,
  },
  title: { color: t.colors.text, fontSize: 14, marginBottom: space.sm },
  value: { fontWeight: '700' },
  bar: { flexDirection: 'row', height: 16, borderRadius: 4, overflow: 'hidden' },
  marker: {
    position: 'absolute',
    top: -3,
    bottom: -3,
    width: 3,
    marginLeft: -1.5,
    borderRadius: 1.5,
  },
  ticks: { height: 18, marginTop: 2 },
  tick: {
    position: 'absolute',
    fontSize: 11,
    color: t.colors.muted,
    transform: [{ translateX: -8 }],
  },
}));
