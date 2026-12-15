import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { makeStyles, space, useTheme } from '../theme';
import { IconButton, type IconName } from './IconButton';
import { Text } from './Text';

export type MenuItem = {
  label: string;
  icon?: IconName;
  destructive?: boolean;
  onPress: () => void;
};

/**
 * "⋯" button that opens a bottom sheet of actions (002 FR-002). A sheet rather than an
 * Alert because Android alerts hold at most three buttons.
 */
export function OverflowMenu({ label, items }: { label: string; items: MenuItem[] }) {
  const t = useTheme();
  const styles = useStyles();
  const [open, setOpen] = useState(false);
  const choose = (item: MenuItem) => {
    setOpen(false);
    item.onPress();
  };
  return (
    <>
      <IconButton icon="ellipsis-horizontal" label={label} onPress={() => setOpen(true)} />
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.backdrop}>
          {/* Tap outside to close; screen readers use Cancel or the escape gesture instead. */}
          <Pressable
            style={StyleSheet.absoluteFill}
            accessible={false}
            importantForAccessibility="no"
            onPress={() => setOpen(false)}
          />
          <View
            style={styles.sheet}
            accessibilityViewIsModal
            onAccessibilityEscape={() => setOpen(false)}
          >
            {items.map((item) => {
              const color = item.destructive ? t.colors.danger : t.colors.text;
              return (
                <Pressable
                  key={item.label}
                  accessibilityRole="button"
                  accessibilityLabel={item.label}
                  onPress={() => choose(item)}
                  style={({ pressed }) => [styles.item, pressed && styles.pressed]}
                >
                  {item.icon ? <Ionicons name={item.icon} size={20} color={color} /> : null}
                  <Text style={[styles.itemText, { color }]}>{item.label}</Text>
                </Pressable>
              );
            })}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cancel"
              onPress={() => setOpen(false)}
              style={({ pressed }) => [styles.item, styles.cancel, pressed && styles.pressed]}
            >
              <Text style={[styles.itemText, styles.cancelText]}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </>
  );
}

const useStyles = makeStyles((t) => ({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: {
    backgroundColor: t.colors.card,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingVertical: space.sm,
    paddingBottom: space.xl,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 52,
    paddingHorizontal: space.lg,
  },
  itemText: { fontSize: 16, fontWeight: '600' },
  cancel: { justifyContent: 'center', borderTopWidth: 1, borderTopColor: t.colors.border },
  cancelText: { color: t.colors.muted, textAlign: 'center', flex: 1 },
  pressed: { backgroundColor: t.colors.surfaceAlt },
}));
