import Ionicons from '@expo/vector-icons/Ionicons';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { SORT_OPTIONS, type PositionSort } from '../domain/sort';
import { makeStyles, space, useTheme } from '../theme';
import { Text } from './Text';

/** Bottom sheet listing the positions-list sorts (002 FR-010). */
export function SortSheet({
  visible,
  value,
  onChange,
  onClose,
}: {
  visible: boolean;
  value: PositionSort;
  onChange: (sort: PositionSort) => void;
  onClose: () => void;
}) {
  const t = useTheme();
  const styles = useStyles();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        {/* Tap outside to close; screen readers use Cancel or the escape gesture instead. */}
        <Pressable
          style={StyleSheet.absoluteFill}
          accessible={false}
          importantForAccessibility="no"
          onPress={onClose}
        />
        <View
          style={styles.sheet}
          accessibilityRole="radiogroup"
          accessibilityViewIsModal
          onAccessibilityEscape={onClose}
        >
          <Text style={styles.title} accessibilityRole="header">
            Sort positions
          </Text>
          {SORT_OPTIONS.map((o) => {
            const on = o.field === value.field && o.dir === value.dir;
            return (
              <Pressable
                key={`${o.field}-${o.dir}`}
                accessibilityRole="radio"
                accessibilityLabel={o.label}
                accessibilityState={{ checked: on }}
                onPress={() => {
                  onChange({ field: o.field, dir: o.dir });
                  onClose();
                }}
                style={({ pressed }) => [styles.item, pressed && styles.pressed]}
              >
                <Text style={[styles.itemText, on && styles.itemOn]}>{o.label}</Text>
                {on ? <Ionicons name="checkmark" size={20} color={t.colors.primary} /> : null}
              </Pressable>
            );
          })}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cancel"
            onPress={onClose}
            style={({ pressed }) => [styles.item, styles.cancel, pressed && styles.pressed]}
          >
            <Text style={styles.cancelText}>Cancel</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const useStyles = makeStyles((t) => ({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: {
    backgroundColor: t.colors.card,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingTop: space.md,
    paddingBottom: space.xl,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: t.colors.text,
    paddingHorizontal: space.lg,
    marginBottom: space.sm,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 48,
    paddingHorizontal: space.lg,
  },
  itemText: { fontSize: 16, color: t.colors.text },
  itemOn: { fontWeight: '700' },
  pressed: { backgroundColor: t.colors.surfaceAlt },
  cancel: { justifyContent: 'center', borderTopWidth: 1, borderTopColor: t.colors.border },
  cancelText: { color: t.colors.muted, fontSize: 16, fontWeight: '600' },
}));
