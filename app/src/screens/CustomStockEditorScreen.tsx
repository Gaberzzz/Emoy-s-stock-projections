import Ionicons from '@expo/vector-icons/Ionicons';
import { useLayoutEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, View } from 'react-native';
import { ICON_COLORS, ICON_SYMBOLS } from '../catalog/iconOptions';
import { monogramFor, monogramText } from '../catalog/monogram';
import { PHOTO_MESSAGES, pickPhotoIcon } from '../catalog/photoIcon';
import { NumberField } from '../components/NumberField';
import { StockBadge, inkOn } from '../components/StockBadge';
import { Text } from '../components/Text';
import { Button, Card, Row } from '../components/ui';
import { LIMITS, type StockIcon } from '../domain/types';
import { validateUrl } from '../domain/url';
import { validateCustomStockName, validateTicker } from '../domain/validateV2';
import type { ScreenProps } from '../navigation/types';
import { useActions, useAppState } from '../state/AppState';
import { makeStyles, space, useTheme } from '../theme';

type IconKind = StockIcon['kind'];
const KINDS: { kind: IconKind; label: string }[] = [
  { kind: 'monogram', label: 'Letters' },
  { kind: 'symbol', label: 'Symbol' },
  { kind: 'photo', label: 'Photo' },
];

/** Add or edit a stock that is not in the catalog (002 FR-026, FR-027). */
export function CustomStockEditorScreen({ route, navigation }: ScreenProps<'CustomStockEditor'>) {
  const t = useTheme();
  const styles = useStyles();
  const { stockId, positionId } = route.params ?? {};
  const { data } = useAppState();
  const actions = useActions();
  const existing = data.customStocks.find((s) => s.id === stockId);

  const [name, setName] = useState(existing?.name ?? '');
  const [ticker, setTicker] = useState(existing?.ticker ?? '');
  const [url, setUrl] = useState(existing?.url ?? '');
  const [errors, setErrors] = useState<{
    name?: string | null;
    ticker?: string | null;
    url?: string | null;
  }>({});
  const initialIcon = existing?.icon;
  const [kind, setKind] = useState<IconKind>(initialIcon?.kind ?? 'monogram');
  const [color, setColor] = useState(
    initialIcon && initialIcon.kind !== 'photo' ? initialIcon.color : ICON_COLORS[0]!,
  );
  const [letters, setLetters] = useState(initialIcon?.kind === 'monogram' ? initialIcon.text : '');
  const [symbol, setSymbol] = useState(
    initialIcon?.kind === 'symbol' ? initialIcon.name : ICON_SYMBOLS[0]!,
  );
  const [photo, setPhoto] = useState(initialIcon?.kind === 'photo' ? initialIcon.dataUri : null);
  const [photoMessage, setPhotoMessage] = useState<string | null>(null);

  useLayoutEffect(() => {
    navigation.setOptions({ title: existing ? 'Edit stock' : 'Add your own stock' });
  }, [navigation, existing]);

  const label = ticker.trim() || name.trim();
  const autoLetters = label ? monogramText(label) : '?';
  const icon: StockIcon =
    kind === 'photo' && photo
      ? { kind: 'photo', dataUri: photo }
      : kind === 'symbol'
        ? { kind: 'symbol', name: symbol, color }
        : { kind: 'monogram', text: (letters.trim() || autoLetters).toUpperCase(), color };

  const choosePhoto = async () => {
    setPhotoMessage(null);
    const r = await pickPhotoIcon();
    if (r.ok) {
      setPhoto(r.icon.dataUri);
      setKind('photo');
    } else if (r.reason !== 'cancelled') setPhotoMessage(PHOTO_MESSAGES[r.reason]);
  };

  const save = () => {
    const next = {
      name: validateCustomStockName(name),
      ticker: validateTicker(ticker),
      url: validateUrl(url),
    };
    setErrors(next);
    if (next.name || next.ticker || next.url) return;
    const finalIcon: StockIcon = kind === 'photo' && !photo ? monogramFor(label) : icon;
    const id = actions.saveCustomStock(
      { name: name.trim(), ticker: ticker.trim() || undefined, url: url.trim(), icon: finalIcon },
      existing?.id,
    );
    if (positionId) actions.setStockRef(positionId, { kind: 'custom', id });
    navigation.goBack();
  };

  const remove = () => {
    if (!existing) return;
    Alert.alert(
      `Delete ${existing.name}?`,
      'Positions linked to it will show no stock. Their numbers do not change.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            actions.removeCustomStock(existing.id);
            navigation.goBack();
          },
        },
      ],
    );
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card>
        <View style={styles.preview}>
          <StockBadge icon={icon} size={56} />
          <View style={{ flex: 1 }}>
            <Text style={styles.previewName}>{name.trim() || 'Your stock'}</Text>
            {ticker.trim() ? <Text style={styles.muted}>{ticker.trim().toUpperCase()}</Text> : null}
          </View>
        </View>
        <NumberField
          label="Name"
          keyboardType="default"
          placeholder="e.g. Keel Holdings"
          value={name}
          error={errors.name}
          onChangeText={(v) => {
            setName(v);
            setErrors((e) => ({ ...e, name: null }));
          }}
        />
        <NumberField
          label="Ticker (optional)"
          keyboardType="default"
          placeholder="e.g. KEEL"
          value={ticker}
          error={errors.ticker}
          onChangeText={(v) => {
            setTicker(v);
            setErrors((e) => ({ ...e, ticker: null }));
          }}
        />
        <NumberField
          label="Live-chart link"
          keyboardType="url"
          placeholder="https://"
          value={url}
          error={errors.url}
          onChangeText={(v) => {
            setUrl(v);
            setErrors((e) => ({ ...e, url: null }));
          }}
        />
      </Card>

      <Card title="Icon">
        <View style={styles.segment} accessibilityRole="radiogroup">
          {KINDS.map((k) => (
            <Pressable
              key={k.kind}
              accessibilityRole="radio"
              accessibilityLabel={k.label}
              accessibilityState={{ checked: kind === k.kind }}
              onPress={() => (k.kind === 'photo' && !photo ? void choosePhoto() : setKind(k.kind))}
              style={[styles.segmentItem, kind === k.kind && styles.segmentOn]}
            >
              <Text style={[styles.segmentText, kind === k.kind && styles.segmentTextOn]}>
                {k.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {kind === 'monogram' ? (
          <NumberField
            label={`Letters (up to ${LIMITS.monogramMax})`}
            keyboardType="default"
            placeholder={autoLetters}
            value={letters}
            onChangeText={(v) => setLetters(v.slice(0, LIMITS.monogramMax))}
          />
        ) : null}

        {kind === 'symbol' ? (
          <View style={styles.grid}>
            {ICON_SYMBOLS.map((s) => (
              <Pressable
                key={s}
                accessibilityRole="radio"
                accessibilityLabel={`Symbol ${s.replace(/-/g, ' ')}`}
                accessibilityState={{ checked: symbol === s }}
                onPress={() => setSymbol(s)}
                style={[styles.cell, symbol === s && { borderColor: t.colors.primary }]}
              >
                <Ionicons name={s} size={22} color={t.colors.text} />
              </Pressable>
            ))}
          </View>
        ) : null}

        {kind !== 'photo' ? (
          <View style={styles.grid}>
            {ICON_COLORS.map((c, i) => (
              <Pressable
                key={c}
                accessibilityRole="radio"
                accessibilityLabel={`Color ${i + 1}`}
                accessibilityState={{ checked: color === c }}
                onPress={() => setColor(c)}
                style={[styles.swatch, { backgroundColor: c }, color === c && styles.swatchOn]}
              >
                {color === c ? <Ionicons name="checkmark" size={18} color={inkOn(c)} /> : null}
              </Pressable>
            ))}
          </View>
        ) : (
          <Row>
            <Button
              kind="secondary"
              title="Choose another photo"
              onPress={() => void choosePhoto()}
            />
          </Row>
        )}
        {photoMessage ? <Text style={styles.error}>{photoMessage}</Text> : null}
      </Card>

      <Button title="Save stock" onPress={save} />
      {existing ? (
        <View style={{ marginTop: space.md }}>
          <Button kind="danger" title="Delete stock" onPress={remove} />
        </View>
      ) : null}
    </ScrollView>
  );
}

const useStyles = makeStyles((t) => ({
  screen: { flex: 1, backgroundColor: t.colors.bg },
  content: { padding: space.lg, paddingBottom: space.xl * 2 },
  preview: { flexDirection: 'row', alignItems: 'center', gap: space.md, marginBottom: space.md },
  previewName: { fontSize: 18, fontWeight: '700', color: t.colors.text },
  muted: { fontSize: 13, color: t.colors.muted },
  error: { color: t.colors.danger, marginTop: space.sm },
  segment: {
    flexDirection: 'row',
    backgroundColor: t.colors.tabsBg,
    borderRadius: 8,
    padding: 2,
    marginBottom: space.md,
  },
  segmentItem: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 6,
  },
  segmentOn: { backgroundColor: t.colors.card },
  segmentText: { color: t.colors.muted, fontWeight: '600' },
  segmentTextOn: { color: t.colors.text },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm, marginBottom: space.md },
  cell: {
    width: 44,
    height: 44,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: t.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatch: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  swatchOn: { borderColor: t.colors.text },
}));
