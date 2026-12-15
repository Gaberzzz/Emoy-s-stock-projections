import { View } from 'react-native';
import { Text } from '../components/Text';
import { makeStyles, space } from '../theme';

/** Legend rows: a coloured key beside text in the text colour (text never wears the series colour). */
export function Legend({
  items,
  shape = 'line',
}: {
  items: { key: string; label: string; color: string; detail?: string }[];
  shape?: 'line' | 'square';
}) {
  const styles = useStyles();
  return (
    <View style={styles.wrap}>
      {items.map((i) => (
        <View key={i.key} style={styles.item}>
          <View
            style={[
              shape === 'line' ? styles.lineKey : styles.squareKey,
              { backgroundColor: i.color },
            ]}
          />
          <Text style={styles.label}>{i.label}</Text>
          {i.detail ? <Text style={styles.detail}>{i.detail}</Text> : null}
        </View>
      ))}
    </View>
  );
}

const useStyles = makeStyles((t) => ({
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: space.md, marginTop: space.sm },
  item: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  lineKey: { width: 14, height: 2, borderRadius: 1 },
  squareKey: { width: 10, height: 10, borderRadius: 2 },
  label: { color: t.colors.text, fontSize: 13 },
  detail: { color: t.colors.muted, fontSize: 13 },
}));
