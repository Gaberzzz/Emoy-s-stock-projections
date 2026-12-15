import type { CalcResult } from '../../calc/types';
import { BarChart } from '../../charts/BarChart';
import { failureText } from '../../components/FailedValue';
import { compactNumber } from '../../charts/scale';
import { formatMoney, formatPrice } from '../../format/format';

/** Net profit per TSR as bars; losses hang below zero (002 research R2). */
export function ProjectionChart({ result }: { result: CalcResult }) {
  return (
    <BarChart
      summary="Net profit if all shares are sold, by target sell rate"
      bars={result.projection.map((row) => ({
        key: String(row.tsr),
        label: formatPrice(row.tsr),
        value: row.netProfit,
        tipText: row.netProfit === null ? undefined : compactNumber(Math.round(row.netProfit)),
        description: `Net profit if all sold at ${formatPrice(row.tsr)}: ${
          row.netProfit === null
            ? failureText(row.failures?.NP?.reason)
            : formatMoney(row.netProfit)
        }`,
      }))}
    />
  );
}
