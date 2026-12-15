import { useLayoutEffect, useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Text } from '../components/Text';
import type { CalcResult } from '../calc/types';
import { orderForDisplay } from '../calc/view';
import {
  FAILED_MESSAGE,
  OFFLINE_MESSAGE,
  THIRD_PARTY_NOTE,
  openLiveChart,
} from '../catalog/openLiveChart';
import type { ResolvedStock } from '../catalog/links';
import { Donut } from '../charts/Donut';
import { Disclaimer } from '../components/Disclaimer';
import { ViewToggle } from '../components/ViewToggle';
import { CustomFormulaMarker } from '../components/CustomFormulaMarker';
import { FadeIn } from '../components/FadeIn';
import { IconButton } from '../components/IconButton';
import { StockBadge } from '../components/StockBadge';
import { Banner, Button, Card, KeyValue } from '../components/ui';
import type { AnalysisKey } from '../domain/types';
import { formatMoney, formatPrice, formatShares } from '../format/format';
import type { ScreenProps } from '../navigation/types';
import { useCalculation, usePosition, usePreferences, useStock } from '../state/AppState';
import { makeStyles, space } from '../theme';
import { ClassificationTab } from './analyses/ClassificationTab';
import { LiquidationTab } from './analyses/LiquidationTab';
import { ProjectionTab } from './analyses/ProjectionTab';
import { ToPlayTab } from './analyses/ToPlayTab';

const TABS = ['Projection', 'Liquidation', 'Classification', 'To Play'] as const;
type Tab = (typeof TABS)[number];
const TAB_KEY: Record<Tab, AnalysisKey> = {
  Projection: 'projection',
  Liquidation: 'liquidation',
  Classification: 'classification',
  'To Play': 'toPlay',
};

function apText(result: CalcResult): string {
  return result.weightedAp === null
    ? 'House money'
    : formatPrice(Math.round(result.weightedAp * 10000) / 10000);
}

/** "View live chart" for the linked stock (002 FR-023 – FR-025). Hidden when none is linked. */
function LiveChartLink({ stock }: { stock: ResolvedStock }) {
  const styles = useStyles();
  const [message, setMessage] = useState<string | null>(null);
  const open = async () => {
    setMessage(null);
    const r = await openLiveChart(stock.url);
    if (r === 'OFFLINE') setMessage(OFFLINE_MESSAGE);
    else if (r === 'FAILED') setMessage(FAILED_MESSAGE);
  };
  const thirdParty =
    stock.source === 'catalog' && stock.url.startsWith('https://www.tradingview.com/');
  return (
    <View style={styles.live}>
      <View style={styles.liveHead}>
        <StockBadge icon={stock.icon} textColor={stock.textColor} size={32} />
        <Text style={styles.liveName}>
          {stock.ticker ? `${stock.name} · ${stock.ticker}` : stock.name}
        </Text>
      </View>
      <Button kind="secondary" title="View live chart" onPress={() => void open()} />
      <Text style={styles.liveNote}>
        {thirdParty ? THIRD_PARTY_NOTE : 'Opens your link in the browser, outside the app.'}
      </Text>
      {message ? (
        <Text style={styles.liveMessage} accessibilityRole="alert">
          {message}
        </Text>
      ) : null}
    </View>
  );
}

/** Reverse the order of % sold rows and/or TSR columns (002 FR-012); saved in preferences. */
function ReverseToggles({ showSteps }: { showSteps: boolean }) {
  const styles = useStyles();
  const [prefs, setPrefs] = usePreferences();
  const items = [
    ...(showSteps
      ? [{ key: 'reverseSteps' as const, label: 'Reverse % sold rows', short: '% sold ↕' }]
      : []),
    { key: 'reverseTsrs' as const, label: 'Reverse TSR columns', short: 'TSR ⇄' },
  ];
  return (
    <View style={styles.reverseRow}>
      {items.map((i) => {
        const on = prefs[i.key];
        return (
          <Pressable
            key={i.key}
            accessibilityRole="switch"
            accessibilityLabel={i.label}
            accessibilityState={{ checked: on }}
            onPress={() => setPrefs({ [i.key]: !on })}
            style={[styles.reverseChip, on && styles.reverseChipOn]}
          >
            <Text style={[styles.reverseText, on && styles.reverseTextOn]}>{i.short}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** TS, NE, AP and the cost donut (002 FR-017). */
function SummaryCard({ result, stock }: { result: CalcResult; stock: ResolvedStock | null }) {
  const { grossCost, recovered, atRisk, houseMoneyProfit } = result.costSplit;
  return (
    <Card title="Summary">
      {stock ? <LiveChartLink stock={stock} /> : null}
      <KeyValue label="Total shares (TS)">{formatShares(result.totalShares)}</KeyValue>
      <KeyValue label="Net expense (NE)">{formatMoney(result.netExpense)}</KeyValue>
      <KeyValue label="Weighted average price">{apText(result)}</KeyValue>
      {grossCost > 0 ? (
        <View style={{ marginTop: space.md }}>
          <Donut
            summary="Cost split"
            formatValue={formatMoney}
            slices={[
              { key: 'recovered', label: 'Recovered by sales', value: recovered },
              { key: 'atRisk', label: 'Still at risk', value: atRisk },
              { key: 'profit', label: 'House-money profit', value: houseMoneyProfit },
            ]}
          />
        </View>
      ) : null}
    </Card>
  );
}

export function AnalysesScreen({ route, navigation }: ScreenProps<'Analyses'>) {
  const styles = useStyles();
  const { positionId, whatIf } = route.params;
  const position = usePosition(positionId);
  const [tab, setTab] = useState<Tab>('Projection');
  const [prefs, setPrefs] = usePreferences();
  const stock = useStock(position?.stockRef);
  const view = prefs.analysisView[TAB_KEY[tab]];
  const outcome = useCalculation(position, whatIf);

  const exists = !!position;
  const name = position?.name;
  useLayoutEffect(() => {
    if (!exists) return;
    navigation.setOptions({
      title: whatIf ? `${name} (preview)` : name,
      // Edit and Sales live only here, in the header (002 FR-002). Hidden in a what-if preview.
      headerRight: whatIf
        ? undefined
        : () => (
            <View style={{ flexDirection: 'row' }}>
              <IconButton
                icon="swap-vertical-outline"
                label="Sales and what-if"
                onPress={() => navigation.navigate('Sales', { positionId })}
              />
              <IconButton
                icon="create-outline"
                label="Edit position"
                onPress={() => navigation.navigate('PositionEditor', { positionId })}
              />
            </View>
          ),
    });
  }, [navigation, exists, name, whatIf, positionId]);

  if (!position || !outcome) {
    return (
      <View style={styles.screen}>
        <Text style={styles.pad}>This position no longer exists.</Text>
      </View>
    );
  }

  const toFormulas = () => navigation.navigate('FormulaInfo', { positionId });
  const result = outcome.result;

  let body;
  if (!result) {
    body = <Banner>{outcome.error}</Banner>;
  } else if (result.status === 'EMPTY') {
    body = (
      <Card>
        <Text style={styles.text}>Add a lot to see the analyses.</Text>
        <Button
          title="Add a lot"
          onPress={() => navigation.navigate('PositionEditor', { positionId })}
        />
      </Card>
    );
  } else if (result.status === 'FULLY_SOLD') {
    const realized = -result.netExpense;
    body = (
      <Card title="All shares sold">
        <KeyValue label="Total result (sales − cost)">{formatMoney(realized)}</KeyValue>
        <Text style={styles.text}>There are no shares left to project.</Text>
      </Card>
    );
  } else {
    const shown = orderForDisplay(result, {
      reverseSteps: prefs.reverseSteps,
      reverseTsrs: prefs.reverseTsrs,
    });
    body = (
      <>
        <SummaryCard result={result} stock={stock} />
        <View style={styles.tabs} accessibilityRole="tablist">
          {TABS.map((t) => (
            <Pressable
              key={t}
              accessibilityRole="tab"
              accessibilityLabel={t}
              accessibilityState={{ selected: tab === t }}
              onPress={() => setTab(t)}
              style={[styles.tab, tab === t && styles.tabActive]}
            >
              <Text style={[styles.tabText, tab === t && styles.tabTextActive]}>{t}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.controls}>
          <ReverseToggles showSteps={tab !== 'Projection'} />
          {!(tab === 'Classification' && result.status === 'HOUSE_MONEY') ? (
            <ViewToggle
              value={view}
              onChange={(v) => setPrefs({ analysisView: { [TAB_KEY[tab]]: v } })}
            />
          ) : null}
        </View>
        <CustomFormulaMarker trace={result.formula} onPress={toFormulas} />
        <FadeIn key={tab}>
          {tab === 'Projection' ? (
            <ProjectionTab result={shown} position={position} view={view} />
          ) : null}
          {tab === 'Liquidation' ? <LiquidationTab result={shown} view={view} /> : null}
          {tab === 'Classification' ? <ClassificationTab result={shown} view={view} /> : null}
          {tab === 'To Play' ? (
            <ToPlayTab
              result={shown}
              profitZoneThreshold={position.profitZoneThreshold}
              view={view}
            />
          ) : null}
        </FadeIn>
      </>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {whatIf ? (
        <Banner>
          Preview — not saved. Includes a what-if sale of {formatShares(whatIf.shares)} shares @{' '}
          {formatPrice(whatIf.price)}.
        </Banner>
      ) : null}
      {position.capitalNote ? <Text style={styles.note}>{position.capitalNote}</Text> : null}
      {body}
      <Disclaimer onPressFormulas={toFormulas} />
    </ScrollView>
  );
}

const useStyles = makeStyles((t) => ({
  screen: { flex: 1, backgroundColor: t.colors.bg },
  content: { padding: space.lg },
  pad: { padding: space.lg },
  note: { color: t.colors.muted, marginBottom: space.sm },
  text: { color: t.colors.text, marginBottom: space.md, fontSize: 15 },
  tabs: {
    flexDirection: 'row',
    backgroundColor: t.colors.tabsBg,
    borderRadius: 10,
    padding: 3,
    marginBottom: space.md,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    minHeight: 40,
    justifyContent: 'center',
  },
  tabActive: { backgroundColor: t.colors.card },
  tabText: { fontSize: 13, color: t.colors.muted, fontWeight: '600', textAlign: 'center' },
  tabTextActive: { color: t.colors.text },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    gap: space.sm,
  },
  reverseRow: { flexDirection: 'row', gap: space.xs, marginBottom: space.sm },
  reverseChip: {
    minHeight: 44,
    paddingHorizontal: space.md,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: t.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reverseChipOn: { backgroundColor: t.colors.surfaceAlt, borderColor: t.colors.primary },
  reverseText: { color: t.colors.muted, fontWeight: '600', fontSize: 13 },
  reverseTextOn: { color: t.colors.text },
  live: {
    paddingBottom: space.md,
    marginBottom: space.md,
    borderBottomWidth: 1,
    borderBottomColor: t.colors.border,
    gap: space.sm,
  },
  liveHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  liveName: { fontSize: 16, fontWeight: '600', color: t.colors.text, flex: 1 },
  liveNote: { fontSize: 12, color: t.colors.muted },
  liveMessage: { fontSize: 14, color: t.colors.danger },
}));
