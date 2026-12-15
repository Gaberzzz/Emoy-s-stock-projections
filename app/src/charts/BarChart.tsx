import { useState } from 'react';
import { Pressable } from 'react-native';
import Svg, { Line, Path, Text as SvgText } from 'react-native-svg';
import { useTheme } from '../theme';
import { fonts } from '../theme/typography';
import { ChartFrame } from './ChartFrame';
import { barPath, compactNumber, linear, niceTicks } from './scale';

export interface Bar {
  key: string;
  /** Category label under the bar, e.g. "4.53". */
  label: string;
  /** null = no value (e.g. a custom formula failed): no bar, "—" at the baseline. */
  value: number | null;
  /** Full text for screen readers and the callout; uses the table's formatted value. */
  description: string;
  /** Short text at the bar tip (shown when there are few bars). */
  tipText?: string;
}

const HEIGHT = 220;
const PAD = { left: 48, right: 8, top: 22, bottom: 28 };
const MAX_BAR = 24;
const TIP_LABEL_LIMIT = 8;

/**
 * Vertical bars from a zero baseline. Gains use the positive pole, losses the negative pole and
 * hang below zero (002 research R2). Single series, so no legend: the title names it.
 */
export function BarChart({ bars, summary }: { bars: Bar[]; summary: string }) {
  const t = useTheme();
  const [selected, setSelected] = useState<string | null>(null);
  const values = bars.flatMap((b) => (b.value === null ? [] : [b.value]));
  const ticks = niceTicks(Math.min(...values, 0), Math.max(...values, 0));
  const domain = { min: ticks[0]!, max: ticks[ticks.length - 1]! };
  const y = linear(domain, HEIGHT - PAD.bottom, PAD.top);
  const zeroY = y(0);

  const geometry = (width: number) => {
    const plotW = width - PAD.left - PAD.right;
    const band = plotW / Math.max(bars.length, 1);
    const barW = Math.min(MAX_BAR, band * 0.6);
    return { band, barW, x0: (i: number) => PAD.left + band * i };
  };

  return (
    <ChartFrame
      summary={summary}
      height={HEIGHT}
      callout={bars.find((b) => b.key === selected)?.description}
      hint="Tap a bar to see its exact value."
      plot={(width) => {
        const { band, barW, x0 } = geometry(width);
        return (
          <Svg width={width} height={HEIGHT} viewBox={`0 0 ${width} ${HEIGHT}`}>
            {ticks.map((v) => (
              <Line
                key={`g${v}`}
                x1={PAD.left}
                x2={width - PAD.right}
                y1={y(v)}
                y2={y(v)}
                stroke={t.chart.grid}
                strokeWidth={1}
              />
            ))}
            {ticks.map((v) => (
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
              </SvgText>
            ))}
            {bars.map((b, i) => {
              const x = x0(i) + (band - barW) / 2;
              if (b.value === null)
                return [
                  <SvgText
                    fontFamily={fonts.regular}
                    key={`n${b.key}`}
                    testID={`bar-missing-${b.key}`}
                    x={x + barW / 2}
                    y={zeroY - 6}
                    fontSize={12}
                    fill={t.chart.inkSecondary}
                    textAnchor="middle"
                  >
                    —
                  </SvgText>,
                  <SvgText
                    fontFamily={fonts.regular}
                    key={`l${b.key}`}
                    x={x + barW / 2}
                    y={HEIGHT - 8}
                    fontSize={11}
                    fill={t.chart.inkSecondary}
                    textAnchor="middle"
                  >
                    {b.label}
                  </SvgText>,
                ];
              const up = b.value >= 0;
              const fill = up ? t.chart.positive : t.chart.negative;
              const tipY = up ? y(b.value) - 6 : y(b.value) + 14;
              return [
                <Path
                  key={`b${b.key}`}
                  testID={`bar-${b.key}`}
                  d={barPath(x, barW, zeroY, y(b.value), up)}
                  fill={fill}
                  opacity={selected && selected !== b.key ? 0.45 : 1}
                />,
                bars.length <= TIP_LABEL_LIMIT && b.tipText ? (
                  <SvgText
                    fontFamily={fonts.regular}
                    key={`v${b.key}`}
                    x={x + barW / 2}
                    y={tipY}
                    fontSize={10}
                    fill={t.chart.ink}
                    textAnchor="middle"
                  >
                    {b.tipText}
                  </SvgText>
                ) : null,
                <SvgText
                  fontFamily={fonts.regular}
                  key={`l${b.key}`}
                  x={x + barW / 2}
                  y={HEIGHT - 8}
                  fontSize={11}
                  fill={t.chart.inkSecondary}
                  textAnchor="middle"
                >
                  {b.label}
                </SvgText>,
              ];
            })}
            <Line
              testID="zero-line"
              x1={PAD.left}
              x2={width - PAD.right}
              y1={zeroY}
              y2={zeroY}
              stroke={t.chart.axis}
              strokeWidth={1}
            />
          </Svg>
        );
      }}
      overlay={(width) => {
        const { band, x0 } = geometry(width);
        return bars.map((b, i) => (
          <Pressable
            key={b.key}
            accessibilityRole="button"
            accessibilityLabel={b.description}
            onPress={() => setSelected((s) => (s === b.key ? null : b.key))}
            style={{
              position: 'absolute',
              left: x0(i),
              width: Math.max(band, 44),
              top: 0,
              height: HEIGHT,
            }}
          />
        ));
      }}
    />
  );
}
