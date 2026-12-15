import { Pressable } from 'react-native';
import { Text } from '../components/Text';
import type { ClassBand, PlayBand } from '../calc/types';
import { BAND_LABEL } from '../domain/bandText';
import { makeStyles, useTheme } from '../theme';

interface Props {
  band: ClassBand | PlayBand;
  onPress?: () => void;
  small?: boolean;
}

/** A band label with its colour. The text label is always shown (never colour alone). */
export function BandChip({ band, onPress, small }: Props) {
  const t = useTheme();
  const styles = useStyles();
  const c = t.band[band];
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityLabel={BAND_LABEL[band]}
      accessibilityHint={onPress ? 'Shows the rule for this band' : undefined}
      style={[styles.chip, small && styles.small, { backgroundColor: c.bg }]}
    >
      <Text style={[styles.text, small && styles.smallText, { color: c.fg }]}>
        {BAND_LABEL[band]}
      </Text>
    </Pressable>
  );
}

const useStyles = makeStyles((t) => ({
  chip: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' },
  small: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 8 },
  text: { fontSize: 14, fontWeight: '600' },
  smallText: { fontSize: 11 },
}));
