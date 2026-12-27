import { BlurView } from 'expo-blur';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Dimensions, Easing, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { mascotQuotes } from '../../mocks/mascotQuotes';
import { SPARK_EVENT_MOOD, SPARK_EVENT_QUOTE_CATEGORY, useSparkOverlayStore } from '../../store/useSparkOverlayStore';
import { colors, fonts, radii, shadows } from '../../theme';
import { fillVars } from '../../utils/resolveMascotQuote';
import { useReducedMotion } from '../../utils/useReducedMotion';
import { ConfettiBurst } from './Mascot';
import { SparkFigure } from './SparkFigure';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const FIGURE_WIDTH = 168;
// Keeps the card above the tab bar and its raised Create button.
const TAB_BAR_CLEARANCE = 92;

// Spark rises from the bottom, standing behind her message card; tapping the screen advances through Spark's
// unread messages one at a time — once the last one's been read, Spark
// plays an exit animation and disappears (rather than looping forever).
// Mounted once at the app root (App.tsx) so `showSpark(...)` works from
// any screen.
export function SparkOverlay() {
  const visible = useSparkOverlayStore((s) => s.visible);
  const eventKey = useSparkOverlayStore((s) => s.eventKey);
  const vars = useSparkOverlayStore((s) => s.vars);
  const hide = useSparkOverlayStore((s) => s.hide);

  const insets = useSafeAreaInsets();
  const reducedMotion = useReducedMotion();
  const [messageIndex, setMessageIndex] = useState(0);
  // Tracks whether Spark's Modal/Canvas should be mounted at all — critical
  // now that the mascot is a live WebGL render, not a static image: Modal's
  // own `visible` prop only hides the native window, it does NOT unmount
  // children. Without this, `if (!eventKey) return null` (eventKey is set
  // once by the first showSpark() call and never cleared) left the 3D
  // Canvas permanently mounted and its rotation render loop permanently
  // running in the background after the very first time Spark appeared —
  // invisible, but still burning GPU/JS-thread cycles forever, which is
  // what was causing the app-wide lag.
  const [mounted, setMounted] = useState(false);
  const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setMessageIndex(0);
      setMounted(true);
      Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(translateY, {
          toValue: 0,
          useNativeDriver: true,
          friction: 7,
          tension: 55,
        }),
      ]).start();
    }
  }, [visible, backdropOpacity, translateY]);

  const runExit = () => {
    Animated.parallel([
      Animated.timing(backdropOpacity, { toValue: 0, duration: 220, useNativeDriver: true }),
      Animated.timing(translateY, {
        toValue: SCREEN_HEIGHT,
        duration: 280,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(() => {
      setMounted(false);
      hide();
    });
  };

  const category = eventKey ? SPARK_EVENT_QUOTE_CATEGORY[eventKey] : 'idle';
  const mood = eventKey ? SPARK_EVENT_MOOD[eventKey] : 'idle';

  // Spark's unread queue for this appearance — every quote in the
  // triggered category, filled with this event's vars, shown one per tap.
  const queue = useMemo(
    () => mascotQuotes[category].map((quote) => fillVars(quote, vars)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [category, visible]
  );

  const currentMessage = queue[messageIndex];
  const hasMoreAfterThis = messageIndex < queue.length - 1;

  const handleTap = () => {
    if (hasMoreAfterThis) {
      setMessageIndex((i) => i + 1);
      return;
    }
    runExit();
  };

  if (!eventKey || !mounted) return null;

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={runExit}>
      <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
        {Platform.OS === 'android' ? (
          // Android: the native blur needs a blurTarget this tree doesn't provide, so use a plain
          // dim — visible enough that it's clear the screen is a popup waiting for a tap.
          <View style={[StyleSheet.absoluteFill, styles.androidDim]} />
        ) : (
          <BlurView intensity={50} tint="dark" style={StyleSheet.absoluteFill} />
        )}
      </Animated.View>

      <Pressable
        style={[styles.tapCatcher, { paddingBottom: Math.max(insets.bottom, 14) + TAB_BAR_CLEARANCE }]}
        onPress={handleTap}
        accessibilityRole="button"
        accessibilityLabel={currentMessage}
        accessibilityHint={hasMoreAfterThis ? 'Shows Spark’s next message' : 'Closes Spark'}
      >
        <Animated.View style={[styles.sparkWrap, { transform: [{ translateY }] }]}>
          {/* Spark stands behind the card: its top edge hides the flat bottom of her artwork. */}
          <View style={styles.figure}>
            <SparkFigure width={FIGURE_WIDTH} mood={mood} />
            {mood === 'celebrating' && !reducedMotion ? <ConfettiBurst /> : null}
          </View>
          <View style={[styles.card, shadows.card]}>
            <View style={styles.cardHeader}>
              <Text style={styles.name}>SPARK</Text>
              {queue.length > 1 ? (
                <View style={styles.dots}>
                  {queue.map((q, i) => (
                    <View key={q} style={[styles.dot, i === messageIndex && styles.dotActive]} />
                  ))}
                </View>
              ) : null}
            </View>
            <Text style={styles.message}>{currentMessage}</Text>
            <Text style={styles.hint}>{hasMoreAfterThis ? 'Tap for next' : 'Tap to close'}</Text>
          </View>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  androidDim: {
    backgroundColor: 'rgba(3, 12, 11, 0.72)',
  },
  tapCatcher: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
  },
  sparkWrap: {
    width: '100%',
    maxWidth: 440,
  },
  figure: {
    alignSelf: 'center',
    marginBottom: -10,
  },
  card: {
    paddingVertical: 18,
    paddingHorizontal: 20,
    gap: 8,
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surfaceElevated,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  name: {
    fontFamily: fonts.bodySemiBold,
    fontSize: 11.5,
    letterSpacing: 0.6,
    color: colors.primaryLight,
  },
  dots: {
    flexDirection: 'row',
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.textMuted,
  },
  dotActive: {
    backgroundColor: colors.primaryLight,
  },
  message: {
    fontFamily: fonts.headingSemiBold,
    fontSize: 17,
    lineHeight: 24,
    color: colors.textPrimary,
  },
  hint: {
    fontFamily: fonts.bodyMedium,
    fontSize: 12,
    color: colors.textSecondary,
  },
});
