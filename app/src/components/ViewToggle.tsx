import { Pressable, View } from 'react-native';
import { Text } from '../components/Text';
import type { AnalysisView } from '../domain/types';
import { makeStyles, space } from '../theme';

const OPTIONS: { value: AnalysisView; label: string; a11y: string }[] = [
  { value: 'table', label: 'Table', a11y: 'Show as table' },
  { value: 'chart', label: 'Chart', a11y: 'Show as chart' },
];

/** Table ⇄ Chart switch for an analysis (002 FR-016, FR-020). */
export function ViewToggle({
  value,
  onChange,
}: {
  value: AnalysisView;
  onChange: (v: AnalysisView) => void;
}) {
  const styles = useStyles();
  return (
    <View style={styles.wrap}>
      {OPTIONS.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="button"
            accessibilityLabel={o.a11y}
            accessibilityState={{ selected: active }}
            onPress={() => onChange(o.value)}
            style={[styles.option, active && styles.active]}
          >
            <Text style={[styles.text, active && styles.activeText]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  wrap: {
    flexDirection: 'row',
    alignSelf: 'flex-end',
    backgroundColor: t.colors.tabsBg,
    borderRadius: 8,
    padding: 2,
    marginBottom: space.sm,
  },
  option: {
    minHeight: 44,
    minWidth: 64,
    paddingHorizontal: space.md,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  active: { backgroundColor: t.colors.card },
  text: { color: t.colors.muted, fontWeight: '600', fontSize: 13 },
  activeText: { color: t.colors.text },
}));
