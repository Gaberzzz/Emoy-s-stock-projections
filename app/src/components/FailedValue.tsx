import { Alert, Pressable, type StyleProp, type TextStyle } from 'react-native';
import { FAILURE_MESSAGES, type FailureReason } from '../calc/formula/evaluate';
import { useTheme } from '../theme';
import { Text } from './Text';

export const NOT_CALCULATED = 'Not calculated';

/** Text for a value that could not be worked out, for labels and descriptions. */
export function failureText(reason: FailureReason | undefined): string {
  return reason ? `${NOT_CALCULATED}: ${FAILURE_MESSAGES[reason]}` : NOT_CALCULATED;
}

/** "—" for a value a custom formula could not produce; tap for the reason (002 FR-035). */
export function FailedValue({
  reason,
  style,
}: {
  reason?: FailureReason;
  style?: StyleProp<TextStyle>;
}) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={failureText(reason)}
      hitSlop={14}
      onPress={() => Alert.alert(NOT_CALCULATED, reason ? FAILURE_MESSAGES[reason] : undefined)}
    >
      <Text style={[{ color: t.colors.muted }, style]}>—</Text>
    </Pressable>
  );
}
