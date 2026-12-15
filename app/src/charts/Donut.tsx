import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { makeStyles, space, useTheme } from '../theme';
import { Legend } from './Legend';

export interface Slice {
  key: string;
  label: string;
  value: number;
}

const SIZE = 132;
const STROKE = 22;
const GAP = 2;

/**
 * A donut of parts of a whole. Colour follows the slice's position in `slices` (its entity),
 * so a zero slice that disappears never repaints the others. The legend prints every value
 * and share, which is the relief for the lighter slice colours (002 research R2, FR-017).
 */
export function Donut({
  slices,
  formatValue,
  summary,
}: {
  slices: Slice[];
  formatValue: (v: number) => string;
  summary: string;
}) {
  const t = useTheme();
  const styles = useStyles();
  const visible = slices
    .map((s, i) => ({ ...s, color: t.chart.series[i]! }))
    .filter((s) => s.value > 0);
  const total = visible.reduce((sum, s) => sum + s.value, 0);
  const pct = (v: number) => `${Math.round((v / (total || 1)) * 100)}%`;
  const r = (SIZE - STROKE) / 2;
  const c = 2 * Math.PI * r;
  const a11y = `${summary}: ${visible.map((s) => `${s.label} ${formatValue(s.value)} (${pct(s.value)})`).join('; ')}`;

  const starts = visible.map((_, i) =>
    visible.slice(0, i).reduce((sum, s) => sum + (s.value / total) * c, 0),
  );
  return (
    <View style={styles.wrap}>
      <View accessible accessibilityRole="image" accessibilityLabel={a11y}>
        <Svg width={SIZE} height={SIZE} viewBox={`0 0 ${SIZE} ${SIZE}`}>
          {visible.map((s, i) => {
            const len = (s.value / total) * c;
            const gap = visible.length > 1 ? GAP : 0;
            return (
              <Circle
                key={s.key}
                testID={`slice-${s.key}`}
                cx={SIZE / 2}
                cy={SIZE / 2}
                r={r}
                fill="none"
                stroke={s.color}
                strokeWidth={STROKE}
                strokeDasharray={`${Math.max(len - gap, 0.01)} ${c}`}
                strokeDashoffset={-starts[i]!}
                transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
              />
            );
          })}
        </Svg>
      </View>
      <View style={styles.legend}>
        <Legend
          shape="square"
          items={visible.map((s) => ({
            key: s.key,
            label: s.label,
            color: s.color,
            detail: `${formatValue(s.value)} · ${pct(s.value)}`,
          }))}
        />
      </View>
    </View>
  );
}

const useStyles = makeStyles(() => ({
  wrap: { flexDirection: 'row', alignItems: 'center', gap: space.md, flexWrap: 'wrap' },
  legend: { flex: 1, minWidth: 140 },
}));
