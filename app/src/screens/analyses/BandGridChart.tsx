import { useState } from 'react';

import { Text } from '../../components/Text';
import { HeatGrid } from '../../charts/HeatGrid';
import { LevelGauge } from '../../charts/LevelGauge';
import { BAND_LABEL } from '../../domain/bandText';
import { formatPercent, formatPrice } from '../../format/format';
import { makeStyles, space, type Band } from '../../theme';

export interface BandCell {
  step: number;
  tsr: number;
  value: number | null;
  text: string;
  band: Band | null;
}

/**
 * Shared chart view for Classification and To Play: a band-coloured grid, and the tapped
 * cell's level on its band ladder.
 */
export function BandGridChart({
  cells,
  thresholds,
  bands,
  min,
  summary,
}: {
  cells: BandCell[][];
  thresholds: number[];
  bands: Band[];
  min?: number;
  summary: string;
}) {
  const styles = useStyles();
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const tsrs = cells[0]?.map((c) => c.tsr) ?? [];
  const place = (c: BandCell) => `${formatPercent(c.step)} sold at ${formatPrice(c.tsr)}`;
  const sel = selected ? cells[selected[0]]?.[selected[1]] : undefined;
  return (
    <>
      <HeatGrid
        summary={summary}
        rowLabels={cells.map((row) => formatPercent(row[0]?.step ?? 0))}
        colLabels={tsrs.map((t) => `@ ${formatPrice(t)}`)}
        selected={selected}
        onSelect={(i, j) => setSelected((s) => (s && s[0] === i && s[1] === j ? null : [i, j]))}
        cell={(i, j) => {
          const c = cells[i]![j]!;
          return {
            text: c.text,
            band: c.band,
            description: `${place(c)}: ${c.text}${c.band ? ` · ${BAND_LABEL[c.band]}` : ''}`,
          };
        }}
      />
      {sel ? (
        <LevelGauge
          title={place(sel)}
          value={sel.value}
          valueText={sel.text}
          thresholds={thresholds}
          bands={bands}
          min={min}
        />
      ) : (
        <Text style={styles.hint}>Tap a cell to see where it sits between the band limits.</Text>
      )}
    </>
  );
}

const useStyles = makeStyles((t) => ({
  hint: { color: t.colors.muted, fontSize: 13, marginTop: space.sm },
}));
