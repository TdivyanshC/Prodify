import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import { useReducedMotion } from '../../utils/useReducedMotion';
import type { MascotMood } from './Mascot';

const mascotImage = require('../../assets/mascot/spark.png');
const ASPECT_RATIO = 647 / 660;

// How lively Spark is, per mood: seconds per breath, how much taller she gets,
// and how far she sways. Small on purpose — big scale pulses read as a glitch.
const MOTION: Record<MascotMood, { duration: number; stretch: number; sway: number }> = {
  idle: { duration: 1900, stretch: 0.015, sway: 1 },
  excited: { duration: 850, stretch: 0.025, sway: 2.5 },
  proud: { duration: 1400, stretch: 0.02, sway: 1.5 },
  sleepy: { duration: 2600, stretch: 0.01, sway: 0.5 },
  celebrating: { duration: 650, stretch: 0.03, sway: 3 },
};

// Spark herself. The artwork is a bust with a flat bottom edge, so she must always
// stand on something (a card's edge) — and she moves from that edge, never lifting
// off it, which is what used to make her look like a floating cut-out.
export function SparkFigure({ width, mood = 'idle' }: { width: number; mood?: MascotMood }) {
  const reducedMotion = useReducedMotion();
  const phase = useRef(new Animated.Value(0)).current;
  const { duration, stretch, sway } = MOTION[mood];

  useEffect(() => {
    if (reducedMotion) {
      phase.setValue(0);
      return;
    }
    const ease = { duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true };
    const loop = Animated.loop(
      Animated.sequence([Animated.timing(phase, { toValue: 1, ...ease }), Animated.timing(phase, { toValue: 0, ...ease })])
    );
    loop.start();
    return () => loop.stop();
  }, [phase, duration, reducedMotion]);

  return (
    <Animated.Image
      source={mascotImage}
      resizeMode="contain"
      style={{
        width,
        height: width / ASPECT_RATIO,
        transformOrigin: 'bottom',
        transform: [
          { rotate: phase.interpolate({ inputRange: [0, 1], outputRange: [`${-sway}deg`, `${sway}deg`] }) },
          { scaleY: phase.interpolate({ inputRange: [0, 1], outputRange: [1, 1 + stretch] }) },
        ],
      }}
    />
  );
}
