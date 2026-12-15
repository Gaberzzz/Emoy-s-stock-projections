import { View } from 'react-native';
import { Text } from '../components/Text';
import { CALC_VERSION } from '../calc/version';
import { makeStyles, space } from '../theme';

export const DISCLAIMER_TEXT =
  'Informational what-if calculations, not financial advice. Past performance does not guarantee future results.';

/** Shown on every analysis screen (FR-012, constitution Principle II). */
export function Disclaimer({ onPressFormulas }: { onPressFormulas?: () => void }) {
  const styles = useStyles();
  return (
    <View style={styles.wrap} testID="disclaimer">
      <Text style={styles.text}>{DISCLAIMER_TEXT}</Text>
      {onPressFormulas ? (
        <Text style={styles.link} accessibilityRole="link" onPress={onPressFormulas}>
          Formulas & version (v{CALC_VERSION})
        </Text>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  wrap: { paddingVertical: space.md, gap: space.xs },
  text: { fontSize: 12, color: t.colors.muted },
  link: { fontSize: 13, color: t.colors.primary, fontWeight: '600' },
}));
