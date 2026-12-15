import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '../components/Text';
import { makeStyles, space, useTheme } from '../theme';

export function Button({
  title,
  onPress,
  kind = 'primary',
  disabled,
  accessibilityLabel,
}: {
  title: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
  accessibilityLabel?: string;
}) {
  const t = useTheme();
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.btn,
        kind === 'primary' && styles.primary,
        kind === 'secondary' && styles.secondary,
        kind === 'danger' && styles.dangerBtn,
        (pressed || disabled) && { opacity: 0.6 },
      ]}
    >
      <Text
        style={[
          styles.btnText,
          kind === 'primary' ? { color: t.colors.primaryText } : { color: t.colors.primary },
          kind === 'danger' && { color: t.colors.danger },
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

export function Card({ children, title }: { children: ReactNode; title?: string }) {
  const styles = useStyles();
  return (
    <View style={styles.card}>
      {title ? (
        <Text style={styles.cardTitle} accessibilityRole="header">
          {title}
        </Text>
      ) : null}
      {children}
    </View>
  );
}

export function Row({ children }: { children: ReactNode }) {
  const styles = useStyles();
  return <View style={styles.row}>{children}</View>;
}

export function KeyValue({ label, children }: { label: string; children: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.kv}>
      <Text style={styles.kvLabel}>{label}</Text>
      {typeof children === 'string' ? <Text style={styles.kvValue}>{children}</Text> : children}
    </View>
  );
}

export function Banner({ children }: { children: ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.banner} accessibilityRole="alert">
      <Text style={styles.bannerText}>{children}</Text>
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  btn: {
    paddingHorizontal: space.md,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
  },
  primary: { backgroundColor: t.colors.primary },
  secondary: { borderWidth: 1, borderColor: t.colors.primary, backgroundColor: t.colors.card },
  dangerBtn: { borderWidth: 1, borderColor: t.colors.danger, backgroundColor: t.colors.card },
  btnText: { fontSize: 15, fontWeight: '600' },
  card: {
    backgroundColor: t.colors.card,
    borderRadius: 12,
    padding: space.lg,
    marginBottom: space.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: t.colors.border,
  },
  cardTitle: { fontSize: 17, fontWeight: '700', marginBottom: space.sm, color: t.colors.text },
  row: { flexDirection: 'row', gap: space.sm, alignItems: 'flex-start', flexWrap: 'wrap' },
  kv: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 3 },
  kvLabel: { color: t.colors.muted, fontSize: 15 },
  kvValue: { color: t.colors.text, fontSize: 15, fontWeight: '600' },
  banner: {
    backgroundColor: t.colors.banner,
    padding: space.md,
    borderRadius: 8,
    marginBottom: space.md,
  },
  bannerText: { color: t.colors.text, fontSize: 14 },
}));
