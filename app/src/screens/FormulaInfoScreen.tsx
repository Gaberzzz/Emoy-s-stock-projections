import { ScrollView, View } from 'react-native';
import { describe as describeFormula, compile } from '../calc/formula/evaluate';
import { FORMULA_TITLES } from '../calc/formula/defaults';
import { customKeys, resolveProfile } from '../calc/profile';
import { CALC_VERSION } from '../calc/version';
import { BandChip } from '../components/BandChip';
import { DISCLAIMER_TEXT } from '../components/Disclaimer';
import { Text } from '../components/Text';
import { Button, Card } from '../components/ui';
import { CLASS_BANDS, PLAY_BANDS, bandRule } from '../domain/bandText';
import { FORMULA_KEYS, type FormulaKey } from '../domain/types';
import type { ScreenProps } from '../navigation/types';
import { useAppState } from '../state/AppState';
import { makeStyles, space } from '../theme';

const BASICS: [string, string][] = [
  ['Total shares', 'TS = Σ shares bought − Σ shares sold'],
  ['Net expense', 'NE = Σ shares × average price − Σ shares sold × sell price'],
  ['Weighted average price', 'AP = NE ÷ TS (all lots, after sales)'],
  ['Recorded sale', 'TS′ = TS − shares sold; NE′ = NE − shares sold × sell price'],
];

const SYMBOL: Record<FormulaKey, string> = {
  GP: 'GP',
  NP: 'NP',
  RD: 'RD',
  REALIZED: 'Realized',
  M: 'M',
  X: 'x',
};

const pretty = (src: string, key: FormulaKey) => {
  const c = compile(key, src);
  const text = c.ok ? describeFormula(c.formula) : src;
  return text.replace(/ \* /g, ' × ').replace(/ \/ /g, ' ÷ ').replace(/ - /g, ' − ');
};

/** The formulas in effect, where they come from, and the band rules (002 FR-033). */
export function FormulaInfoScreen({ route, navigation }: ScreenProps<'FormulaInfo'>) {
  const styles = useStyles();
  const { data } = useAppState();
  const positionId = route.params?.positionId;
  const position = positionId ? data.positions.find((p) => p.id === positionId) : undefined;
  const profile = resolveProfile(data.formulaProfile, position?.formulaOverride ?? null);
  const custom = new Set(customKeys(profile));
  const sourceText =
    profile.source === 'default'
      ? 'Workbook formulas (Stocks-Projection.xlsx).'
      : profile.source === 'app'
        ? `Custom app-wide formulas, revision ${profile.revision}.`
        : `Custom formulas for ${position?.name ?? 'this position'}, revision ${profile.revision}.`;
  const limits = {
    classThresholds: profile.classThresholds,
    breakevenFloor: profile.breakevenFloor,
  };
  const pz = position?.profitZoneThreshold ?? 350;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card title="Formulas in use">
        <Text style={styles.source}>{sourceText}</Text>
        {BASICS.map(([name, f]) => (
          <View key={name} style={styles.formula}>
            <Text style={styles.name}>{name}</Text>
            <Text style={styles.text}>{f}</Text>
          </View>
        ))}
        {FORMULA_KEYS.map((k) => (
          <View key={k} style={styles.formula}>
            <Text style={styles.name}>
              {FORMULA_TITLES[k]}
              {custom.has(k) ? '  · custom' : ''}
            </Text>
            <Text style={styles.text}>{`${SYMBOL[k]} = ${pretty(profile.expressions[k], k)}`}</Text>
          </View>
        ))}
        <Text style={styles.muted}>
          p is the % sold (0.3 = 30 %). Money is shown to 2 decimals. Bands are decided on the value
          as shown (rounded to 2 decimals), so the label always matches the number.
        </Text>
        <View style={{ height: space.sm }} />
        <Button
          kind="secondary"
          title={position ? `Edit formulas for ${position.name}` : 'Edit formulas'}
          onPress={() =>
            navigation.navigate('Formulas', position ? { positionId: position.id } : undefined)
          }
        />
      </Card>
      <Card title="Classification bands">
        {CLASS_BANDS.map((b) => (
          <View key={b} style={styles.formula}>
            <BandChip band={b} />
            <Text style={styles.text}>{bandRule(b, pz, limits)}</Text>
          </View>
        ))}
      </Card>
      <Card title="To Play bands">
        {PLAY_BANDS.map((b) => (
          <View key={b} style={styles.formula}>
            <BandChip band={b} />
            <Text style={styles.text}>{bandRule(b, pz, limits)}</Text>
          </View>
        ))}
        <Text style={styles.muted}>
          The Profit Zone threshold (350 by default) can be changed for each position.
        </Text>
      </Card>
      <Card title="About">
        <Text style={styles.text}>Calculation version {CALC_VERSION}</Text>
        <Text style={styles.text}>
          Based on Stocks-Projection.xlsx. All data stays on this phone; the app makes no network
          requests except opening a live-chart link when you tap it.
        </Text>
        <Text style={styles.muted}>{DISCLAIMER_TEXT}</Text>
      </Card>
    </ScrollView>
  );
}

const useStyles = makeStyles((t) => ({
  screen: { flex: 1, backgroundColor: t.colors.bg },
  content: { padding: space.lg },
  source: { color: t.colors.text, fontWeight: '600', marginBottom: space.md },
  formula: { marginBottom: space.md, gap: space.xs },
  name: { fontWeight: '700', color: t.colors.text },
  text: { color: t.colors.text, fontSize: 15 },
  muted: { color: t.colors.muted, fontSize: 13, marginTop: space.sm },
}));
