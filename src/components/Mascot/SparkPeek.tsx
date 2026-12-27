import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radii } from '../../theme';
import { SparkFigure } from './SparkFigure';

const FIGURE_WIDTH = 92;

interface SparkPeekProps {
  onPress: () => void;
}

// At-rest Spark on Home: she stands on the bottom edge of her own card, head
// above the top of it, in the page flow — so she never floats over other
// content or crowds the tab bar. SparkOverlay is the full pop-up.
export function SparkPeek({ onPress }: SparkPeekProps) {
  return (
    <Pressable onPress={onPress} style={styles.wrap} accessibilityRole="button" accessibilityLabel="Talk to Spark">
      <View style={styles.card}>
        <Text style={styles.title}>Spark’s here</Text>
        <Text style={styles.hint}>Tap to say hi</Text>
      </View>
      <View style={styles.figure} pointerEvents="none">
        <View style={styles.sink}>
          <SparkFigure width={FIGURE_WIDTH} />
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    // Room for the part of Spark that rises above the card.
    paddingTop: 26,
  },
  card: {
    height: 70,
    justifyContent: 'center',
    gap: 2,
    paddingLeft: FIGURE_WIDTH + 28,
    paddingRight: 16,
    borderRadius: radii.card,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  // Clipped at the card's bottom edge, with its rounded corner, so the sway
  // never shows the artwork's cut line. Tall enough not to clip her hair.
  figure: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    width: FIGURE_WIDTH + 30,
    height: 104,
    paddingLeft: 14,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    borderBottomLeftRadius: radii.card,
  },
  sink: {
    marginBottom: -3,
  },
  title: {
    fontFamily: fonts.headingSemiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  hint: {
    fontFamily: fonts.bodyRegular,
    fontSize: 13,
    color: colors.textSecondary,
  },
});
