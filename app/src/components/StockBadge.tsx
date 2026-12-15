import Ionicons from '@expo/vector-icons/Ionicons';
import { Image, View } from 'react-native';
import { isIconSymbol } from '../catalog/iconOptions';
import { monogramFor } from '../catalog/monogram';
import type { StockIcon } from '../domain/types';
import { contrastRatio, useTheme } from '../theme';
import { Text } from './Text';

/** White or near-black, whichever reads better on the badge color. */
export function inkOn(bg: string): string {
  return contrastRatio('#FFFFFF', bg) >= 4.5 ? '#FFFFFF' : '#111111';
}

/**
 * A stock's round badge (002 FR-022, FR-026): monogram letters, a built-in symbol, or a photo.
 * Decorative: the stock's name is always written next to it, so screen readers skip it.
 */
export function StockBadge({
  icon,
  name,
  textColor,
  size = 36,
}: {
  icon: StockIcon | null;
  /** Used for the placeholder when there is no icon. */
  name?: string;
  textColor?: string;
  size?: number;
}) {
  const t = useTheme();
  const shown = icon ?? monogramFor(name ?? '?');
  const round = { width: size, height: size, borderRadius: size / 2 };
  if (shown.kind === 'photo') {
    return (
      <Image
        testID="stock-badge-photo"
        source={{ uri: shown.dataUri }}
        style={round}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      />
    );
  }
  const ink = textColor ?? inkOn(shown.color);
  // A near-black badge on a dark card (or near-white on light) gets an outline so it stays visible.
  const outline =
    contrastRatio(shown.color, t.colors.card) < 1.6
      ? { borderWidth: 1, borderColor: t.colors.border }
      : null;
  return (
    <View
      testID={`stock-badge-${shown.kind}`}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[
        round,
        { backgroundColor: shown.color, alignItems: 'center', justifyContent: 'center' },
      ]}
    >
      {shown.kind === 'symbol' ? (
        <Ionicons
          name={isIconSymbol(shown.name) ? shown.name : 'help'}
          size={Math.round(size * 0.55)}
          color={ink}
        />
      ) : (
        <Text
          style={{
            color: ink,
            fontWeight: '700',
            fontSize: Math.round(size * (shown.text.length > 2 ? 0.3 : 0.4)),
          }}
          numberOfLines={1}
        >
          {shown.text}
        </Text>
      )}
    </View>
  );
}
