import { useState } from 'react';
import { View } from 'react-native';
import { Text } from '../../components/Text';
import type { ClassBand, PlayBand } from '../../calc/types';
import { BandChip } from '../../components/BandChip';
import { bandRule, type BandLimits } from '../../domain/bandText';
import { makeStyles, space } from '../../theme';

/** Tappable legend: tapping a band shows its rule in plain language (US2 scenario 4). */
export function BandLegend({
  bands,
  profitZoneThreshold,
  limits,
}: {
  bands: (ClassBand | PlayBand)[];
  profitZoneThreshold?: number;
  limits?: BandLimits;
}) {
  const styles = useStyles();
  const [selected, setSelected] = useState<ClassBand | PlayBand | null>(null);
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Legend — tap a band for its rule</Text>
      <View style={styles.chips}>
        {bands.map((b) => (
          <BandChip key={b} band={b} onPress={() => setSelected((s) => (s === b ? null : b))} />
        ))}
      </View>
      {selected ? (
        <Text style={styles.rule} accessibilityLiveRegion="polite">
          {bandRule(selected, profitZoneThreshold, limits)}
        </Text>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  wrap: { marginTop: space.lg, gap: space.sm },
  title: { fontWeight: '600', color: t.colors.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  rule: {
    color: t.colors.text,
    fontSize: 14,
    backgroundColor: t.colors.card,
    padding: space.md,
    borderRadius: 8,
  },
}));
