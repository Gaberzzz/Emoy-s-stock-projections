import type { CalcResult } from '../../calc/types';
import { LineChart } from '../../charts/LineChart';
import { formatMoney, formatPercent, formatPrice } from '../../format/format';

/** Cash realized by % sold, one line per TSR (002 research R2). */
export function LiquidationChart({ result }: { result: CalcResult }) {
  const grid = result.liquidation;
  const tsrs = grid[0]?.map((c) => c.tsr) ?? [];
  return (
    <LineChart
      summary="Cash realized by % sold, one line per target sell rate"
      xTitle="% sold"
      xLabels={grid.map((row) => formatPercent(row[0]?.step ?? 0))}
      series={tsrs.map((tsr, j) => ({
        key: String(tsr),
        label: `@ ${formatPrice(tsr)}`,
        values: grid.map((row) => row[j]?.value ?? 0),
      }))}
      formatValue={formatMoney}
    />
  );
}
