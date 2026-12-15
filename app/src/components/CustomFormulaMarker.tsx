import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable } from 'react-native';
import type { FormulaTrace } from '../calc/types';
import { makeStyles, space, useTheme } from '../theme';
import { Text } from './Text';

export const CUSTOM_FORMULA = 'Custom formula';

export function traceText(trace: FormulaTrace): string {
  const scope = trace.source === 'position' ? 'this position' : 'app-wide';
  return `${CUSTOM_FORMULA} · ${scope}, revision ${trace.revision}`;
}

/**
 * Shown on every analysis whenever results come from custom formulas (002 FR-033). Tapping it
 * shows the formulas actually used.
 */
export function CustomFormulaMarker({
  trace,
  onPress,
}: {
  trace: FormulaTrace;
  onPress: () => void;
}) {
  const t = useTheme();
  const styles = useStyles();
  if (trace.source === 'default') return null;
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${traceText(trace)}. Show the formulas used`}
      onPress={onPress}
      style={styles.wrap}
    >
      <Ionicons name="flask-outline" size={16} color={t.colors.text} />
      <Text style={styles.text}>{traceText(trace)}</Text>
      <Ionicons name="chevron-forward" size={14} color={t.colors.muted} />
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    alignSelf: 'flex-start',
    minHeight: 36,
    paddingHorizontal: space.md,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: t.colors.primary,
    backgroundColor: t.colors.surfaceAlt,
    marginBottom: space.md,
  },
  text: { color: t.colors.text, fontSize: 13, fontWeight: '600' },
}));
