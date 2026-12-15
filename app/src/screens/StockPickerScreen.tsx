import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, TextInput, View } from 'react-native';
import { catalogUrl, defaultCatalogUrl, validateUrl } from '../catalog/links';
import { searchCatalog, type SearchHit } from '../catalog/search';
import type { CatalogStock } from '../catalog/usStocks';
import { IconButton } from '../components/IconButton';
import { NumberField } from '../components/NumberField';
import { StockBadge } from '../components/StockBadge';
import { Text } from '../components/Text';
import { Button, Card, Row } from '../components/ui';
import type { StockRef } from '../domain/types';
import type { ScreenProps } from '../navigation/types';
import { useActions, useAppState, usePosition } from '../state/AppState';
import { makeStyles, space, useTheme } from '../theme';

const sameRef = (a: StockRef | null | undefined, b: StockRef) =>
  !!a &&
  a.kind === b.kind &&
  (a.kind === 'catalog' ? a.ticker === (b as typeof a).ticker : a.id === (b as typeof a).id);

/** Change a catalog stock's live-chart link, or put the TradingView default back (FR-027). */
function LinkEditor({ stock, onClose }: { stock: CatalogStock; onClose: () => void }) {
  const styles = useStyles();
  const { data } = useAppState();
  const actions = useActions();
  const overridden = stock.ticker in data.catalogLinkOverrides;
  const [url, setUrl] = useState(catalogUrl(stock, data.catalogLinkOverrides));
  const [error, setError] = useState<string | null>(null);
  const save = () => {
    const err = validateUrl(url);
    setError(err);
    if (err) return;
    const value = url.trim();
    actions.setLinkOverride(stock.ticker, value === defaultCatalogUrl(stock) ? null : value);
    onClose();
  };
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.dialog} accessibilityViewIsModal onAccessibilityEscape={onClose}>
          <Text style={styles.dialogTitle} accessibilityRole="header">
            {`Live-chart link for ${stock.name}`}
          </Text>
          <NumberField
            label="Link"
            keyboardType="url"
            value={url}
            error={error}
            onChangeText={(t) => {
              setUrl(t);
              setError(null);
            }}
          />
          <Row>
            <Button title="Save link" onPress={save} />
            {overridden ? (
              <Button
                kind="secondary"
                title="Use TradingView"
                onPress={() => {
                  actions.setLinkOverride(stock.ticker, null);
                  onClose();
                }}
              />
            ) : null}
            <Button kind="secondary" title="Cancel" onPress={onClose} />
          </Row>
        </View>
      </View>
    </Modal>
  );
}

/**
 * Pick the stock a position follows (002 US3): built-in catalog, the user's own stocks, or none.
 * Opened from Settings without a position, it manages links and custom stocks instead.
 */
export function StockPickerScreen({ route, navigation }: ScreenProps<'StockPicker'>) {
  const t = useTheme();
  const styles = useStyles();
  const positionId = route.params?.positionId;
  const position = usePosition(positionId ?? '');
  const { data } = useAppState();
  const actions = useActions();
  const [query, setQuery] = useState('');
  const [editingLink, setEditingLink] = useState<CatalogStock | null>(null);

  const hits = searchCatalog(query, data.customStocks);
  const catalogHits = hits.filter((h) => h.source === 'catalog');
  const customHits = hits.filter((h) => h.source === 'custom');
  const current = position?.stockRef ?? null;

  const choose = (ref: StockRef | null) => {
    if (!positionId) return;
    actions.setStockRef(positionId, ref);
    navigation.goBack();
  };

  const row = (h: SearchHit) => {
    const ref: StockRef =
      h.source === 'catalog'
        ? { kind: 'catalog', ticker: h.stock.ticker }
        : { kind: 'custom', id: h.stock.id };
    const selected = sameRef(current, ref);
    const ticker = h.stock.ticker;
    const label = ticker ? `${h.stock.name}, ${ticker}` : h.stock.name;
    const onPress = () => {
      if (positionId) choose(ref);
      else if (h.source === 'custom')
        navigation.navigate('CustomStockEditor', { stockId: h.stock.id });
      else setEditingLink(h.stock);
    };
    return (
      <View
        key={`${h.source}-${ticker ?? ''}-${'id' in h.stock ? h.stock.id : ''}`}
        style={styles.row}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityState={{ selected }}
          onPress={onPress}
          style={styles.rowMain}
        >
          <StockBadge
            icon={
              h.source === 'catalog'
                ? { kind: 'monogram', text: h.stock.ticker.slice(0, 4), color: h.stock.brandColor }
                : h.stock.icon
            }
            textColor={h.source === 'catalog' ? h.stock.textColor : undefined}
          />
          <View style={styles.rowText}>
            <Text style={styles.name}>{h.stock.name}</Text>
            {ticker ? (
              <Text style={styles.muted}>
                {h.source === 'catalog' ? `${ticker} · ${h.stock.exchange}` : ticker}
              </Text>
            ) : null}
          </View>
          {selected ? <Ionicons name="checkmark" size={22} color={t.colors.primary} /> : null}
        </Pressable>
        {h.source === 'catalog' ? (
          <IconButton
            icon="link-outline"
            label={`Change link for ${h.stock.name}`}
            onPress={() => setEditingLink(h.stock)}
          />
        ) : (
          <IconButton
            icon="create-outline"
            label={`Edit ${h.stock.name}`}
            onPress={() => navigation.navigate('CustomStockEditor', { stockId: h.stock.id })}
          />
        )}
      </View>
    );
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <TextInput
          accessibilityLabel="Search stocks"
          placeholder="Search by name or ticker"
          placeholderTextColor={t.colors.muted}
          value={query}
          onChangeText={setQuery}
          autoCapitalize="none"
          autoCorrect={false}
          style={styles.search}
        />
        {positionId ? (
          <Button kind="secondary" title="No stock" onPress={() => choose(null)} />
        ) : null}
        <View style={{ height: space.md }} />
        <Card title="My stocks">
          {customHits.length > 0 ? (
            customHits.map(row)
          ) : (
            <Text style={styles.muted}>
              {query ? 'None of your stocks match.' : 'Stocks you add yourself appear here.'}
            </Text>
          )}
          <View style={{ height: space.sm }} />
          <Button
            kind="secondary"
            title="Add your own stock"
            onPress={() => navigation.navigate('CustomStockEditor', { positionId })}
          />
        </Card>
        <Card title="US stocks">
          {catalogHits.length > 0 ? (
            catalogHits.map(row)
          ) : (
            <Text style={styles.muted}>No US stock matches “{query.trim()}”.</Text>
          )}
          <Text style={styles.note}>
            Live-chart links open TradingView, a third-party site. Badges are letters, not company
            logos.
          </Text>
        </Card>
      </ScrollView>
      {editingLink ? <LinkEditor stock={editingLink} onClose={() => setEditingLink(null)} /> : null}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  screen: { flex: 1, backgroundColor: t.colors.bg },
  content: { padding: space.lg },
  search: {
    borderWidth: 1,
    borderColor: t.colors.border,
    backgroundColor: t.colors.card,
    color: t.colors.text,
    borderRadius: 10,
    paddingHorizontal: space.md,
    minHeight: 44,
    fontSize: 16,
    marginBottom: space.md,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  rowMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 52,
    paddingVertical: space.xs,
  },
  rowText: { flex: 1 },
  name: { fontSize: 16, fontWeight: '600', color: t.colors.text },
  muted: { fontSize: 13, color: t.colors.muted },
  note: { fontSize: 12, color: t.colors.muted, marginTop: space.md },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    padding: space.lg,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  dialog: { backgroundColor: t.colors.card, borderRadius: 12, padding: space.lg },
  dialogTitle: { fontSize: 17, fontWeight: '700', color: t.colors.text, marginBottom: space.md },
}));
