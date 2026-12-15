import { type TextStyle, type StyleProp } from 'react-native';
import { Text } from '../components/Text';
import { formatMoney, round2 } from '../format/format';
import { useTheme } from '../theme';

interface Props {
  value: number;
  /** Colour negatives as a loss and positives as a gain. */
  signed?: boolean;
  style?: StyleProp<TextStyle>;
}

export function MoneyText({ value, signed, style }: Props) {
  const t = useTheme();
  const r = round2(value);
  const color = signed
    ? r < 0
      ? t.colors.loss
      : r > 0
        ? t.colors.gain
        : t.colors.text
    : t.colors.text;
  return (
    <Text style={[{ color, fontVariant: ['tabular-nums'] }, style]}>{formatMoney(value)}</Text>
  );
}
