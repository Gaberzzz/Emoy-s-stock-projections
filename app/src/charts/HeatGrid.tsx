import { Pressable, ScrollView, View } from 'react-native';
import { Text } from '../components/Text';
import { BAND_LABEL } from '../domain/bandText';
import { makeStyles, space, useTheme, type Band } from '../theme';

export interface HeatCell {
  /** Value as shown in the table, or "—". */
  text: string;
  band: Band | null;
  /** Full description for screen readers, e.g. "20% sold at 8.53: -94.00 · Capital Gap". */
  description: string;
}

const ROW_HEAD = 52;
const CELL_W = 88;
const CELL_H = 44;

/**
 * % sold (rows) × TSR (columns), each cell filled with its band colour and showing its value and
 * band (colour is never the only cue). Tapping a cell selects it (002 research R2).
 */
export function HeatGrid({
  rowLabels,
  colLabels,
  cell,
  onSelect,
  selected,
  summary,
}: {
  rowLabels: string[];
  colLabels: string[];
  cell: (row: number, col: number) => HeatCell;
  onSelect?: (row: number, col: number) => void;
  selected?: [number, number] | null;
  summary: string;
}) {
  const t = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.wrap}>
      <Text style={styles.summary} accessibilityRole="header">
        {summary}
      </Text>
      <View style={styles.row}>
        <View>
          <View style={[styles.head, { width: ROW_HEAD }]}>
            <Text style={styles.headText}>% sold</Text>
          </View>
          {rowLabels.map((r) => (
            <View key={r} style={[styles.rowHead, { width: ROW_HEAD }]}>
              <Text style={styles.headText}>{r}</Text>
            </View>
          ))}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator>
          <View>
            <View style={styles.row}>
              {colLabels.map((c) => (
                <View key={c} style={[styles.head, { width: CELL_W }]}>
                  <Text style={styles.headText}>{c}</Text>
                </View>
              ))}
            </View>
            {rowLabels.map((r, i) => (
              <View key={r} style={styles.row}>
                {colLabels.map((c, j) => {
                  const cl = cell(i, j);
                  const colors = cl.band ? t.band[cl.band] : null;
                  const isSel = selected?.[0] === i && selected?.[1] === j;
                  return (
                    <Pressable
                      key={c}
                      accessibilityRole="button"
                      accessibilityLabel={cl.description}
                      accessibilityState={{ selected: isSel }}
                      onPress={onSelect ? () => onSelect(i, j) : undefined}
                      style={[
                        styles.cell,
                        { backgroundColor: colors ? colors.bg : t.colors.card },
                        isSel && { borderColor: t.colors.text, borderWidth: 2 },
                      ]}
                    >
                      <Text
                        style={[styles.value, { color: colors ? colors.fg : t.colors.muted }]}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        minimumFontScale={0.75}
                      >
                        {cl.text}
                      </Text>
                      {cl.band ? (
                        <Text
                          style={[styles.band, { color: colors!.fg }]}
                          numberOfLines={1}
                          adjustsFontSizeToFit
                          minimumFontScale={0.8}
                        >
                          {BAND_LABEL[cl.band]}
                        </Text>
                      ) : null}
                    </Pressable>
                  );
                })}
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  wrap: {
    backgroundColor: t.chart.surface,
    borderRadius: 12,
    padding: space.md,
    borderWidth: 1,
    borderColor: t.colors.border,
  },
  summary: { color: t.colors.muted, fontSize: 13, marginBottom: space.sm },
  row: { flexDirection: 'row' },
  head: { height: 28, justifyContent: 'center', paddingHorizontal: 4 },
  rowHead: { height: CELL_H, justifyContent: 'center', paddingHorizontal: 4 },
  headText: { color: t.colors.text, fontWeight: '600', fontSize: 12 },
  cell: {
    width: CELL_W - 2,
    height: CELL_H - 2,
    margin: 1,
    borderRadius: 4,
    paddingHorizontal: 4,
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  value: { fontSize: 13, fontWeight: '700', fontVariant: ['tabular-nums'] },
  band: { fontSize: 9, fontWeight: '600' },
}));
