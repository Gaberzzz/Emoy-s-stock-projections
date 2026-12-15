import { useLayoutEffect, useMemo, useState } from 'react';
import { Alert, LayoutAnimation, Pressable, ScrollView, View } from 'react-native';
import { Text } from '../components/Text';
import { validateName } from '../calc/validate';
import { IconButton } from '../components/IconButton';
import { NumberField } from '../components/NumberField';
import { OverflowMenu } from '../components/OverflowMenu';
import { SortSheet } from '../components/SortSheet';
import { StockBadge } from '../components/StockBadge';
import { Banner, Button, Card } from '../components/ui';
import { safeCalculate } from '../domain/helpers';
import { sortLabel, sortPositions } from '../domain/sort';
import type { Position } from '../domain/types';
import { formatMoney, formatShares } from '../format/format';
import type { ScreenProps } from '../navigation/types';
import { useActions, useAppState, usePreferences, useStock } from '../state/AppState';
import { makeStyles, space, useReducedMotion } from '../theme';

function PositionRow({
  position,
  onOpen,
  onEdit,
  onDuplicate,
  onDelete,
}: {
  position: Position;
  onOpen: () => void;
  onEdit: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const styles = useStyles();
  const r = safeCalculate(position).result;
  const stock = useStock(position.stockRef);
  const summary = r
    ? `${formatShares(r.totalShares)} shares · NE ${formatMoney(r.netExpense)}`
    : 'Needs attention';
  return (
    <Card>
      <View style={styles.rowHead}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Open ${position.name}`}
          onPress={onOpen}
          style={styles.rowMain}
        >
          <View style={styles.titleLine}>
            <StockBadge
              icon={stock?.icon ?? null}
              name={position.name}
              textColor={stock?.textColor}
              size={32}
            />
            <Text style={styles.name}>{position.name}</Text>
          </View>
          {position.capitalNote ? <Text style={styles.muted}>{position.capitalNote}</Text> : null}
          <Text style={styles.summary}>{summary}</Text>
        </Pressable>
        <OverflowMenu
          label={`More actions for ${position.name}`}
          items={[
            { label: 'Edit', icon: 'create-outline', onPress: onEdit },
            { label: 'Duplicate', icon: 'copy-outline', onPress: onDuplicate },
            { label: 'Delete', icon: 'trash-outline', destructive: true, onPress: onDelete },
          ]}
        />
      </View>
    </Card>
  );
}

export function PositionsListScreen({ navigation }: ScreenProps<'PositionsList'>) {
  const styles = useStyles();
  const { data, recovered, saveFailed } = useAppState();
  const actions = useActions();
  const [name, setName] = useState('');
  const [nameError, setNameError] = useState<string | null>(null);
  const reduced = useReducedMotion();
  const [prefs, setPrefs] = usePreferences();
  const [sortOpen, setSortOpen] = useState(false);
  const sorted = useMemo(
    () => sortPositions(data.positions, prefs.positionSort),
    [data.positions, prefs.positionSort],
  );

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <View style={{ flexDirection: 'row' }}>
          <IconButton
            icon="swap-vertical-outline"
            label="Sort positions"
            onPress={() => setSortOpen(true)}
          />
          <IconButton
            icon="settings-outline"
            label="Settings"
            onPress={() => navigation.navigate('Settings')}
          />
        </View>
      ),
    });
  }, [navigation]);

  /** Rows slide in/out on add, duplicate and delete unless Reduce Motion is on (002 FR-007). */
  const animateList = () => {
    if (!reduced) LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
  };

  const create = () => {
    const err = validateName(name);
    setNameError(err);
    if (err) return;
    const id = actions.addPosition(name);
    setName('');
    navigation.navigate('PositionEditor', { positionId: id });
  };

  const confirmDelete = (p: Position) =>
    Alert.alert(`Delete ${p.name}?`, 'Its lots, target sell rates and sales will be removed.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          animateList();
          actions.removePosition(p.id);
        },
      },
    ]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {recovered ? (
        <Banner>
          Your saved data couldn’t be read, so the app started empty. A copy of the old data was
          kept on this phone.
        </Banner>
      ) : null}
      {saveFailed ? <Banner>Your latest changes could not be saved on this phone.</Banner> : null}

      {data.positions.length === 0 ? (
        <Card>
          <Text style={styles.text}>No positions yet.</Text>
          <Text style={styles.muted}>
            Create one below, or start from the example in Stocks-Projection.xlsx.
          </Text>
          <View style={{ height: space.sm }} />
          <Button
            kind="secondary"
            title="Add example (KEEL)"
            onPress={() => actions.addExample()}
          />
        </Card>
      ) : null}

      {sorted.length > 1 ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Sorted by ${sortLabel(prefs.positionSort)}. Change sort`}
          onPress={() => setSortOpen(true)}
        >
          <Text style={styles.sortNote}>{`Sorted: ${sortLabel(prefs.positionSort)}`}</Text>
        </Pressable>
      ) : null}

      {sorted.map((p) => (
        <PositionRow
          key={p.id}
          position={p}
          onOpen={() => navigation.navigate('Analyses', { positionId: p.id })}
          onEdit={() => navigation.navigate('PositionEditor', { positionId: p.id })}
          onDuplicate={() => {
            animateList();
            actions.duplicatePosition(p.id);
          }}
          onDelete={() => confirmDelete(p)}
        />
      ))}

      <Card title="New position">
        <NumberField
          label="New position name or ticker"
          keyboardType="default"
          placeholder="e.g. KEEL"
          value={name}
          error={nameError}
          onChangeText={(t) => {
            setName(t);
            setNameError(null);
          }}
          onSubmitEditing={create}
        />
        <Button title="Create position" onPress={create} />
      </Card>
      <SortSheet
        visible={sortOpen}
        value={prefs.positionSort}
        onClose={() => setSortOpen(false)}
        onChange={(positionSort) => {
          animateList();
          setPrefs({ positionSort });
        }}
      />
      <Pressable onPress={() => navigation.navigate('FormulaInfo')} accessibilityRole="link">
        <Text style={styles.link}>How the numbers are calculated</Text>
      </Pressable>
    </ScrollView>
  );
}

const useStyles = makeStyles((t) => ({
  screen: { flex: 1, backgroundColor: t.colors.bg },
  content: { padding: space.lg },
  rowHead: { flexDirection: 'row', alignItems: 'flex-start' },
  rowMain: { flex: 1 },
  titleLine: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginBottom: 2 },
  name: { fontSize: 18, fontWeight: '700', color: t.colors.text },
  summary: { fontSize: 15, color: t.colors.text, marginVertical: space.sm },
  text: { fontSize: 16, color: t.colors.text, fontWeight: '600' },
  muted: { color: t.colors.muted, fontSize: 13 },
  sortNote: { color: t.colors.muted, fontSize: 13, marginBottom: space.sm },
  link: { color: t.colors.primary, fontWeight: '600', textAlign: 'center', padding: space.md },
}));
