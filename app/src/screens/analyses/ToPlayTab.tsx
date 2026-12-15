import { View } from 'react-native';
import { Text } from '../../components/Text';
import type { CalcResult } from '../../calc/types';
import type { AnalysisView } from '../../domain/types';
import { BandChip } from '../../components/BandChip';
import { failureText } from '../../components/FailedValue';
import { MoneyText } from '../../components/MoneyText';
import { ResultGrid } from '../../components/ResultGrid';
import { BAND_LABEL, PLAY_BANDS } from '../../domain/bandText';
import { formatMoney, formatPercent, formatPrice } from '../../format/format';
import { makeStyles, space } from '../../theme';
import { BandGridChart } from './BandGridChart';
import { BandLegend } from './BandLegend';

export function ToPlayTab({
  result,
  profitZoneThreshold,
  view = 'table',
}: {
  result: CalcResult;
  /** The band floor is result.formula.breakevenFloor (0 unless customised). */
  profitZoneThreshold: number;
  view?: AnalysisView;
}) {
  const styles = useStyles();
  const grid = result.toPlay;
  const steps = grid.map((row) => row[0]?.step ?? 0);
  const tsrs = grid[0]?.map((c) => c.tsr) ?? [];
  return (
    <View>
      <Text style={styles.intro}>
        x = cash realized − net expense: what is left to play with after taking back 100% of your
        net expense (“house money” approach).
      </Text>
      {view === 'chart' ? (
        <BandGridChart
          summary="To Play by % sold and target sell rate"
          thresholds={[result.formula.breakevenFloor, profitZoneThreshold]}
          bands={PLAY_BANDS}
          cells={grid.map((row) =>
            row.map((c) => ({
              step: c.step,
              tsr: c.tsr,
              value: c.value.x,
              text: c.value.x === null ? '—' : formatMoney(c.value.x),
              band: c.value.band,
            })),
          )}
        />
      ) : (
        <ResultGrid
          steps={steps}
          tsrs={tsrs}
          cellHeight={74}
          describeCell={(i, j) => {
            const c = grid[i]![j]!;
            const { x, band, failure } = c.value;
            const v = x === null ? failureText(failure?.reason) : formatMoney(x);
            return `${formatPercent(c.step)} sold at ${formatPrice(c.tsr)}: ${v}${band ? `, ${BAND_LABEL[band]}` : ''}`;
          }}
          renderCell={(i, j) => {
            const { x, band, failure } = grid[i]![j]!.value;
            return (
              <>
                <MoneyText value={x} failure={failure?.reason} signed style={styles.value} />
                {band ? <BandChip band={band} small /> : null}
              </>
            );
          }}
        />
      )}
      <BandLegend
        bands={PLAY_BANDS}
        profitZoneThreshold={profitZoneThreshold}
        limits={result.formula}
      />
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  intro: { color: t.colors.muted, marginBottom: space.md, fontSize: 14 },
  value: { fontSize: 14, fontWeight: '600' },
}));
