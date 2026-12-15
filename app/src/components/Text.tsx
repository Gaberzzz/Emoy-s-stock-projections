import { StyleSheet, Text as RNText, type TextProps, type TextStyle } from 'react-native';
import { useTheme } from '../theme';
import { fontForWeight, typeScale, type TextVariant } from '../theme/typography';

/**
 * The app's text: Inter at the weight asked for, the theme's text colour, and the type scale
 * (002 FR-001). A `fontWeight` in `style` is turned into the matching Inter file.
 */
export function Text({ variant = 'body', style, ...rest }: TextProps & { variant?: TextVariant }) {
  const t = useTheme();
  const flat = StyleSheet.flatten([
    { color: t.colors.text },
    typeScale[variant],
    style,
  ]) as TextStyle;
  const { fontWeight, ...without } = flat;
  return <RNText {...rest} style={[without, { fontFamily: fontForWeight(fontWeight) }]} />;
}
