import { useState } from 'react';
import { View } from 'react-native';
import { Text } from '../../components/Text';
import type { CalcResult } from '../../calc/types';
import { MoneyText } from '../../components/MoneyText';
import { Button, Card, KeyValue } from '../../components/ui';
import type { AnalysisView, Position } from '../../domain/types';
import { formatPrice } from '../../format/format';
import { makeStyles, space } from '../../theme';
import { ProjectionChart } from './ProjectionChart';

export function ProjectionTab({
  result,
  position,
  view = 'table',
}: {
  result: CalcResult;
  position: Position;
  view?: AnalysisView;
}) {
  const styles = useStyles();
  const [perLot, setPerLot] = useState(false);
  return (
    <View>
      {result.projection.length === 0 ? (
        <Text style={styles.muted}>Add a target sell rate to see projections.</Text>
      ) : null}

      {view === 'chart' && result.projection.length > 0 ? (
        <ProjectionChart result={result} />
      ) : null}

      {view === 'table' &&
        result.projection.map((row) => (
          <Card key={row.tsr} title={`If all sold @ ${formatPrice(row.tsr)}`}>
            <KeyValue label="Gross profit (GP)">
              <MoneyText
                value={row.grossProfit}
                failure={row.failures?.GP?.reason}
                style={styles.value}
              />
            </KeyValue>
            <KeyValue label="Net profit (NP)">
              <MoneyText
                value={row.netProfit}
                failure={row.failures?.NP?.reason}
                signed
                style={styles.value}
              />
            </KeyValue>
            <KeyValue label="Rate diff vs. average (RD)">
              {row.rateDiffPosition === null && !row.failures?.RD ? (
                '—'
              ) : (
                <MoneyText
                  value={row.rateDiffPosition}
                  failure={row.failures?.RD?.reason}
                  signed
                  style={styles.value}
                />
              )}
            </KeyValue>
            {perLot
              ? row.rateDiffPerLot.map((rd, i) => (
                  <KeyValue
                    key={position.lots[i]?.id ?? i}
                    label={`  Lot ${i + 1} (@ ${formatPrice(position.lots[i]?.averagePrice ?? 0)})`}
                  >
                    <MoneyText value={rd} signed style={styles.value} />
                  </KeyValue>
                ))
              : null}
          </Card>
        ))}

      {view === 'table' && result.projection.length > 0 && position.lots.length > 1 ? (
        <Button
          kind="secondary"
          title={perLot ? 'Hide rate diff per lot' : 'Show rate diff per lot'}
          onPress={() => setPerLot((v) => !v)}
        />
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  value: { fontSize: 15, fontWeight: '600' },
  muted: { color: t.colors.muted, marginBottom: space.md },
}));
