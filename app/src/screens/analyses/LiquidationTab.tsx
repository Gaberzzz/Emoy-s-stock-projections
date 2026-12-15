import { View } from 'react-native';
import { Text } from '../../components/Text';
import type { CalcResult } from '../../calc/types';
import type { AnalysisView } from '../../domain/types';
import { MoneyText } from '../../components/MoneyText';
import { ResultGrid } from '../../components/ResultGrid';
import { formatMoney, formatPercent, formatPrice } from '../../format/format';
import { makeStyles, space } from '../../theme';
import { LiquidationChart } from './LiquidationChart';

export function LiquidationTab({
  result,
  view = 'table',
}: {
  result: CalcResult;
  view?: AnalysisView;
}) {
  const styles = useStyles();
  const grid = result.liquidation;
  const steps = grid.map((row) => row[0]?.step ?? 0);
  const tsrs = grid[0]?.map((c) => c.tsr) ?? [];
  return (
    <View>
      <Text style={styles.intro}>
        Cash realized if you sell this % of your shares at each target sell rate (TS × p × TSR).
      </Text>
      {view === 'chart' ? (
        <LiquidationChart result={result} />
      ) : (
        <ResultGrid
          steps={steps}
          tsrs={tsrs}
          describeCell={(i, j) => {
            const c = grid[i]![j]!;
            return `${formatPercent(c.step)} sold at ${formatPrice(c.tsr)}: ${formatMoney(c.value)}`;
          }}
          renderCell={(i, j) => <MoneyText value={grid[i]![j]!.value} style={styles.value} />}
        />
      )}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  intro: { color: t.colors.muted, marginBottom: space.md, fontSize: 14 },
  value: { fontSize: 14, fontWeight: '600' },
}));
