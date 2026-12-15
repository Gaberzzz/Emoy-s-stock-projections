import { Pressable, ScrollView, View } from 'react-native';
import appConfig from '../../app.json';
import { CALC_VERSION } from '../calc/version';
import { Text } from '../components/Text';
import { Card } from '../components/ui';
import type { Appearance } from '../domain/types';
import { usePreferences } from '../state/AppState';
import { makeStyles, space } from '../theme';

const APPEARANCE: { value: Appearance; label: string; hint: string }[] = [
  { value: 'system', label: 'Match phone', hint: 'Follows the light or dark setting of this phone.' },
  { value: 'light', label: 'Light', hint: 'Always light.' },
  { value: 'dark', label: 'Dark', hint: 'Always dark.' },
];

/** Appearance and About (002 FR-004, FR-005). */
export function SettingsScreen() {
  const styles = useStyles();
  const [prefs, setPrefs] = usePreferences();
  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card title="Appearance">
        <View accessibilityRole="radiogroup">
          {APPEARANCE.map((o) => {
            const on = prefs.appearance === o.value;
            return (
              <Pressable
                key={o.value}
                accessibilityRole="radio"
                accessibilityLabel={o.label}
                accessibilityHint={o.hint}
                accessibilityState={{ checked: on }}
                onPress={() => setPrefs({ appearance: o.value })}
                style={styles.option}
              >
                <View style={[styles.radio, on && styles.radioOn]}>
                  {on ? <View style={styles.dot} /> : null}
                </View>
                <View style={styles.optionText}>
                  <Text style={styles.label}>{o.label}</Text>
                  <Text style={styles.hint}>{o.hint}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      </Card>
      <Card title="About">
        <Text style={styles.about}>{`App version ${appConfig.expo.version}`}</Text>
        <Text style={styles.about}>{`Calculation version ${CALC_VERSION}`}</Text>
        <Text style={styles.hint}>
          Everything you enter stays on this phone. Projections are estimates, not financial
          advice.
        </Text>
      </Card>
    </ScrollView>
  );
}

const useStyles = makeStyles((t) => ({
  screen: { flex: 1, backgroundColor: t.colors.bg },
  content: { padding: space.lg },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 52,
    paddingVertical: space.sm,
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: t.colors.muted,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: t.colors.primary },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: t.colors.primary },
  optionText: { flex: 1 },
  label: { fontSize: 16, fontWeight: '600', color: t.colors.text },
  hint: { fontSize: 13, color: t.colors.muted },
  about: { fontSize: 15, color: t.colors.text, marginBottom: space.xs },
}));
