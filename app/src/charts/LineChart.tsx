import { useState } from 'react';
import { Pressable } from 'react-native';
import { Text } from '../components/Text';
import Svg, { Circle, Line, Polyline, Text as SvgText } from 'react-native-svg';
import { makeStyles, useTheme } from '../theme';
import { fonts } from '../theme/typography';
import { ChartFrame } from './ChartFrame';
import { Legend } from './Legend';
import { compactNumber, linear, niceTicks } from './scale';

export interface LineSeries {
  key: string;
  label: string;
  /** null = no value at that x (a custom formula failed); the line breaks there. */
  values: (number | null)[];
}

/** Runs of consecutive values, so a missing value breaks the line instead of bridging it. */
function segments(values: (number | null)[]): { i: number; v: number }[][] {
  const out: { i: number; v: number }[][] = [];
  let run: { i: number; v: number }[] = [];
  values.forEach((v, i) => {
    if (v === null) {
      if (run.length) out.push(run);
      run = [];
    } else run.push({ i, v });
  });
  if (run.length) out.push(run);
  return out;
}

const HEIGHT = 220;
const PAD = { left: 48, right: 16, top: 12, bottom: 28 };
/** Categorical slots are never cycled: past 8 lines the rest stay in the table. */
export const MAX_SERIES = 8;

/**
 * One line per series over shared x categories (e.g. % sold). Legend for identity, a tap on a
 * column lists every series value there (002 research R2).
 */
export function LineChart({
  xLabels,
  series,
  formatValue,
  xTitle,
  summary,
}: {
  xLabels: string[];
  series: LineSeries[];
  formatValue: (v: number) => string;
  xTitle: string;
  summary: string;
}) {
  const t = useTheme();
  const styles = useStyles();
  const [selected, setSelected] = useState<number | null>(null);
  const shown = series.slice(0, MAX_SERIES);
  const hidden = series.length - shown.length;
  const all = shown.flatMap((s) => s.values.filter((v): v is number => v !== null));
  const ticks = niceTicks(Math.min(...all, 0), Math.max(...all, 0));
  const y = linear({ min: ticks[0]!, max: ticks[ticks.length - 1]! }, HEIGHT - PAD.bottom, PAD.top);

  const xAt = (width: number) => {
    const plotW = width - PAD.left - PAD.right;
    const n = xLabels.length;
    return (i: number) => (n === 1 ? PAD.left + plotW / 2 : PAD.left + (plotW * i) / (n - 1));
  };

  const describe = (i: number) =>
    `${xLabels[i]} sold: ${shown
      .map((s) => ({ label: s.label, v: s.values[i] ?? null }))
      .sort((a, b) => (b.v ?? -Infinity) - (a.v ?? -Infinity))
      .map((e) => `${e.label} ${e.v === null ? 'not calculated' : formatValue(e.v)}`)
      .join('; ')}`;

  return (
    <ChartFrame
      summary={summary}
      height={HEIGHT}
      callout={selected === null ? null : describe(selected)}
      hint={`Tap a ${xTitle} column to see exact values.`}
      plot={(width) => {
        const x = xAt(width);
        return (
          <Svg width={width} height={HEIGHT} viewBox={`0 0 ${width} ${HEIGHT}`}>
            {ticks.map((v) => [
              <Line
                key={`g${v}`}
                x1={PAD.left}
                x2={width - PAD.right}
                y1={y(v)}
                y2={y(v)}
                stroke={v === 0 ? t.chart.axis : t.chart.grid}
                strokeWidth={1}
              />,
              <SvgText
                fontFamily={fonts.regular}
                key={`t${v}`}
                x={PAD.left - 6}
                y={y(v) + 4}
                fontSize={11}
                fill={t.chart.inkSecondary}
                textAnchor="end"
              >
                {compactNumber(v)}
              </SvgText>,
            ])}
            {xLabels.map((l, i) => (
              <SvgText
                fontFamily={fonts.regular}
                key={`x${l}`}
                x={x(i)}
                y={HEIGHT - 8}
                fontSize={11}
                fill={t.chart.inkSecondary}
                textAnchor="middle"
              >
                {l}
              </SvgText>
            ))}
            {selected !== null ? (
              <Line
                x1={x(selected)}
                x2={x(selected)}
                y1={PAD.top}
                y2={HEIGHT - PAD.bottom}
                stroke={t.chart.axis}
                strokeWidth={1}
              />
            ) : null}
            {shown.map((s, si) => {
              const color = t.chart.series[si]!;
              return [
                ...segments(s.values).map((seg, k) => (
                  <Polyline
                    key={`l${s.key}-${k}`}
                    testID={k === 0 ? `line-${s.key}` : `line-${s.key}-${k}`}
                    points={seg.map((p) => `${x(p.i)},${y(p.v)}`).join(' ')}
                    fill="none"
                    stroke={color}
                    strokeWidth={2}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                )),
                ...s.values.map((v, i) =>
                  v === null ? null : (
                    <Circle
                      key={`p${s.key}-${i}`}
                      testID={`point-${s.key}-${i}`}
                      cx={x(i)}
                      cy={y(v)}
                      r={4}
                      fill={color}
                      stroke={t.chart.surface}
                      strokeWidth={2}
                    />
                  ),
                ),
              ];
            })}
          </Svg>
        );
      }}
      overlay={(width) => {
        const x = xAt(width);
        const n = xLabels.length;
        const colW =
          n === 1 ? width - PAD.left - PAD.right : (width - PAD.left - PAD.right) / (n - 1);
        return xLabels.map((l, i) => (
          <Pressable
            key={l}
            accessibilityRole="button"
            accessibilityLabel={describe(i)}
            onPress={() => setSelected((s) => (s === i ? null : i))}
            style={{
              position: 'absolute',
              left: x(i) - Math.max(colW, 44) / 2,
              width: Math.max(colW, 44),
              top: 0,
              height: HEIGHT,
            }}
          />
        ));
      }}
      footer={
        <>
          {shown.length > 1 ? (
            <Legend
              items={shown.map((s, si) => ({
                key: s.key,
                label: s.label,
                color: t.chart.series[si]!,
              }))}
            />
          ) : null}
          {hidden > 0 ? (
            <Text style={styles.note}>
              Showing the first {MAX_SERIES}. {hidden} more target sell rates are in the table.
            </Text>
          ) : null}
        </>
      }
    />
  );
}

const useStyles = makeStyles((t) => ({
  note: { color: t.colors.muted, fontSize: 13, marginTop: 6 },
}));
