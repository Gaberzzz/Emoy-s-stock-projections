import { type TextStyle, type StyleProp } from 'react-native';
import { Text } from '../components/Text';
import { formatMoney, round2 } from '../format/format';
import type { FailureReason } from '../calc/formula/evaluate';
import { useTheme } from '../theme';
import { FailedValue } from './FailedValue';

interface Props {
  /** null = could not be calculated; shows "—" with the reason on tap. */
  value: number | null;
  failure?: FailureReason;
  /** Colour negatives as a loss and positives as a gain. */
  signed?: boolean;
  style?: StyleProp<TextStyle>;
}

export function MoneyText({ value, signed, style, failure }: Props) {
  const t = useTheme();
  if (value === null) return <FailedValue reason={failure} style={style} />;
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
