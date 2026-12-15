import { TextInput, View, type KeyboardTypeOptions } from 'react-native';
import { Text } from '../components/Text';
import { makeStyles, space, useTheme } from '../theme';

interface Props {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  error?: string | null;
  placeholder?: string;
  /** Defaults to a decimal keypad; use "default" for text fields. */
  keyboardType?: KeyboardTypeOptions;
  testID?: string;
  onSubmitEditing?: () => void;
}

/** A labelled input with an inline error message. */
export function NumberField({
  label,
  value,
  onChangeText,
  error,
  placeholder,
  keyboardType = 'decimal-pad',
  testID,
  onSubmitEditing,
}: Props) {
  const t = useTheme();
  const styles = useStyles();
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        testID={testID}
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmitEditing}
        placeholder={placeholder}
        placeholderTextColor={t.colors.muted}
        keyboardType={keyboardType}
        style={[styles.input, error ? styles.inputError : null]}
      />
      {error ? (
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  wrap: { flex: 1, minWidth: 100, marginBottom: space.sm },
  label: { fontSize: 13, color: t.colors.muted, marginBottom: 2 },
  input: {
    borderWidth: 1,
    borderColor: t.colors.border,
    borderRadius: 8,
    paddingHorizontal: space.sm,
    paddingVertical: 8,
    fontSize: 16,
    backgroundColor: t.colors.card,
    color: t.colors.text,
  },
  inputError: { borderColor: t.colors.danger },
  error: { color: t.colors.danger, fontSize: 13, marginTop: 2 },
}));
