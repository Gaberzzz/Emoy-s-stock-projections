import { useLayoutEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { calculate } from '../calc/calculate';
import { ALLOWED_NAMES, DEFAULT_FORMULAS, FORMULA_TITLES } from '../calc/formula/defaults';
import { checkForSave, FAILURE_MESSAGES } from '../calc/formula/evaluate';
import { resolveProfile, type EffectiveProfile } from '../calc/profile';
import type { CalcResult, Num } from '../calc/types';
import { NumberField } from '../components/NumberField';
import { Text } from '../components/Text';
import { Banner, Button, Card } from '../components/ui';
import { examplePosition } from '../domain/examples';
import { toCalcInput } from '../domain/helpers';
import {
  DEFAULT_BREAKEVEN_FLOOR,
  DEFAULT_CLASS_THRESHOLDS,
  FORMULA_KEYS,
  type ClassThresholds,
  type FormulaKey,
  type FormulaProfile,
} from '../domain/types';
import { validateClassThresholds } from '../domain/validateV2';
import {
  formatMoney,
  formatMultiple,
  formatPercent,
  formatPrice,
  parseNumber,
} from '../format/format';
import type { ScreenProps } from '../navigation/types';
import { useActions, useAppState } from '../state/AppState';
import type { FormulaScope } from '../state/reducer';
import { makeStyles, space } from '../theme';

const THRESHOLD_FIELDS: { key: keyof ClassThresholds; label: string }[] = [
  { key: 'costRecovered', label: 'Cost Recovered starts at M =' },
  { key: 'profitLocked', label: 'Profit Locked starts at M =' },
  { key: 'overLiquidation', label: 'Over Liquidation starts at M =' },
];

function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

/** The value a formula gives on the preview position's first TSR (and first % sold). */
function previewOf(key: FormulaKey, r: CalcResult): Num {
  const row = r.projection[0];
  switch (key) {
    case 'GP':
      return row?.grossProfit ?? null;
    case 'NP':
      return row?.netProfit ?? null;
    case 'RD':
      return row?.rateDiffPosition ?? null;
    case 'REALIZED':
      return r.liquidation[0]?.[0]?.value ?? null;
    case 'M':
      return r.classification[0]?.[0]?.value.m ?? null;
    case 'X':
      return r.toPlay[0]?.[0]?.value.x ?? null;
  }
}

/**
 * Edit the six workbook formulas and the band limits, app-wide or for one position
 * (002 US5, FR-030 – FR-035). Every save is a new revision; Reset goes back to the workbook.
 */
export function FormulasScreen({ route, navigation }: ScreenProps<'Formulas'>) {
  const styles = useStyles();
  const positionId = route.params?.positionId;
  const { data } = useAppState();
  const actions = useActions();
  const position = positionId ? data.positions.find((p) => p.id === positionId) : undefined;
  const scope: FormulaScope = position
    ? { kind: 'position', positionId: position.id }
    : { kind: 'app' };
  const saved: FormulaProfile | null = position ? position.formulaOverride : data.formulaProfile;
  // Start from what applies now: the position's override, else the app's formulas.
  const start = resolveProfile(data.formulaProfile, position?.formulaOverride ?? null);

  const [exprs, setExprs] = useState<Record<FormulaKey, string>>({ ...start.expressions });
  const [limits, setLimits] = useState<Record<keyof ClassThresholds, string>>({
    costRecovered: String(start.classThresholds.costRecovered),
    profitLocked: String(start.classThresholds.profitLocked),
    overLiquidation: String(start.classThresholds.overLiquidation),
  });
  const [floor, setFloor] = useState(String(start.breakevenFloor));

  useLayoutEffect(() => {
    navigation.setOptions({ title: position ? `Formulas: ${position.name}` : 'Formulas' });
  }, [navigation, position]);

  const errors = useMemo(() => {
    const out: Partial<Record<FormulaKey, string>> = {};
    for (const k of FORMULA_KEYS) {
      const c = checkForSave(k, exprs[k]);
      if (!c.ok) out[k] = c.error.message;
    }
    return out;
  }, [exprs]);

  const thresholds: ClassThresholds | null = (() => {
    const v = {
      costRecovered: parseNumber(limits.costRecovered),
      profitLocked: parseNumber(limits.profitLocked),
      overLiquidation: parseNumber(limits.overLiquidation),
    };
    return v.costRecovered === null || v.profitLocked === null || v.overLiquidation === null
      ? null
      : (v as ClassThresholds);
  })();
  const thresholdError = thresholds
    ? validateClassThresholds(thresholds)
    : 'Enter a number for each band limit.';
  const floorValue = parseNumber(floor);
  const floorError = floorValue === null ? 'Enter a number, e.g. 0.' : null;
  const valid = Object.keys(errors).length === 0 && !thresholdError && !floorError;

  const previewPosition =
    position ?? data.positions[0] ?? examplePosition({ id: 'preview', now: '' });
  const preview = useMemo(() => {
    if (!valid || !thresholds || floorValue === null) return null;
    const profile: EffectiveProfile = {
      source: position ? 'position' : 'app',
      revision: 0,
      expressions: exprs,
      classThresholds: thresholds,
      breakevenFloor: floorValue,
    };
    try {
      const r = calculate({ ...toCalcInput(previewPosition), formulas: profile });
      return r.status === 'ACTIVE' || r.status === 'HOUSE_MONEY' ? r : null;
    } catch {
      return null;
    }
  }, [valid, thresholds, floorValue, exprs, position, previewPosition]);

  const previewText = (k: FormulaKey): string | null => {
    if (!preview) return null;
    const tsr = preview.projection[0]?.tsr;
    const step = preview.liquidation[0]?.[0]?.step;
    if (tsr === undefined) return null;
    const v = previewOf(k, preview);
    const where = ['GP', 'NP', 'RD'].includes(k)
      ? `@ ${formatPrice(tsr)}`
      : `${formatPercent(step ?? 0)} sold @ ${formatPrice(tsr)}`;
    if (v === null) {
      const failure =
        k === 'M'
          ? preview.classification[0]?.[0]?.value.failure
          : k === 'X'
            ? preview.toPlay[0]?.[0]?.value.failure
            : k === 'REALIZED'
              ? preview.liquidationFailures?.['0,0']
              : preview.projection[0]?.failures?.[k as 'GP' | 'NP' | 'RD'];
      return `On ${previewPosition.name} ${where}: — ${failure ? FAILURE_MESSAGES[failure.reason] : ''}`.trim();
    }
    return `On ${previewPosition.name} ${where}: ${k === 'M' ? formatMultiple(v) : formatMoney(v)}`;
  };

  const save = () => {
    if (!valid || !thresholds || floorValue === null) return;
    actions.saveFormulas(scope, {
      expressions: exprs,
      classThresholds: thresholds,
      breakevenFloor: floorValue,
    });
    navigation.goBack();
  };

  const reset = () => {
    Alert.alert(
      position ? `Use the app formulas for ${position.name}?` : 'Reset to the workbook formulas?',
      position
        ? 'This position’s own formulas will be removed.'
        : 'All six formulas and the band limits go back to Stocks-Projection.xlsx.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            actions.resetFormulas(scope);
            navigation.goBack();
          },
        },
      ],
    );
  };

  const restoreDefaults = () => {
    setExprs({ ...DEFAULT_FORMULAS });
    setLimits({
      costRecovered: String(DEFAULT_CLASS_THRESHOLDS.costRecovered),
      profitLocked: String(DEFAULT_CLASS_THRESHOLDS.profitLocked),
      overLiquidation: String(DEFAULT_CLASS_THRESHOLDS.overLiquidation),
    });
    setFloor(String(DEFAULT_BREAKEVEN_FLOOR));
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Card>
        <Text style={styles.text}>
          {position
            ? `These formulas replace the app-wide ones for ${position.name} only.`
            : 'These formulas apply to every position that has no formulas of its own.'}
        </Text>
        <Text style={styles.muted}>
          {saved
            ? `Revision ${saved.revision} · saved ${formatDate(saved.updatedAt)}`
            : position
              ? 'Uses the app formulas now.'
              : 'Uses the workbook formulas now.'}
        </Text>
        <Text style={styles.muted}>
          Use + − × ÷ as + - * /, parentheses, and min, max, abs, round2.
        </Text>
      </Card>

      <Card title="Formulas">
        {FORMULA_KEYS.map((k) => (
          <View key={k} style={styles.field}>
            <NumberField
              label={`${FORMULA_TITLES[k]} (${k})`}
              keyboardType="default"
              placeholder={DEFAULT_FORMULAS[k]}
              value={exprs[k]}
              error={errors[k] ?? null}
              onChangeText={(v) => setExprs((e) => ({ ...e, [k]: v }))}
            />
            <Text style={styles.hint}>{`Can use: ${ALLOWED_NAMES[k].join(', ')}`}</Text>
            {previewText(k) ? <Text style={styles.preview}>{previewText(k)}</Text> : null}
          </View>
        ))}
      </Card>

      <Card title="Classification band limits">
        {THRESHOLD_FIELDS.map((f) => (
          <NumberField
            key={f.key}
            label={f.label}
            value={limits[f.key]}
            onChangeText={(v) => setLimits((l) => ({ ...l, [f.key]: v }))}
          />
        ))}
        {thresholdError ? <Text style={styles.error}>{thresholdError}</Text> : null}
      </Card>

      <Card title="To Play break-even floor">
        <NumberField
          label="Capital Gap below x ="
          value={floor}
          error={floorError}
          onChangeText={setFloor}
        />
        {position && floorValue !== null && floorValue >= position.profitZoneThreshold ? (
          <Banner>
            The floor is not below this position’s Profit Zone threshold (
            {formatMoney(position.profitZoneThreshold)}), so there is no Breakeven band.
          </Banner>
        ) : null}
      </Card>

      <Button title="Save formulas" onPress={save} disabled={!valid} />
      <View style={{ height: space.md }} />
      <Button kind="secondary" title="Fill in the workbook formulas" onPress={restoreDefaults} />
      {saved ? (
        <View style={{ marginTop: space.md }}>
          <Button kind="danger" title="Reset to default" onPress={reset} />
        </View>
      ) : null}
    </ScrollView>
  );
}

const useStyles = makeStyles((t) => ({
  screen: { flex: 1, backgroundColor: t.colors.bg },
  content: { padding: space.lg, paddingBottom: space.xl * 2 },
  text: { color: t.colors.text, fontSize: 15, marginBottom: space.xs },
  muted: { color: t.colors.muted, fontSize: 13, marginTop: space.xs },
  field: { marginBottom: space.sm },
  hint: { color: t.colors.muted, fontSize: 12, marginTop: -space.xs },
  preview: { color: t.colors.text, fontSize: 13, marginTop: space.xs },
  error: { color: t.colors.danger, fontSize: 13 },
}));
