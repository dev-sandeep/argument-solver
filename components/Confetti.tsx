import React, { useEffect } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
} from 'react-native-reanimated';
import { COLORS } from '../constants/colors';

const PARTICLE_COUNT = 40;
const DURATION = 2500;
const COLORS_LIST = COLORS.wheel;
const { width: SCREEN_WIDTH } = Dimensions.get('window');

function randomIn(min: number, max: number) {
  return min + Math.random() * (max - min);
}

interface Particle {
  id: number;
  startX: number;
  startY: number;
  color: string;
  size: number;
  delay: number;
  angle: number;
  distance: number;
}

export function Confetti() {
  const particles = React.useMemo(() => {
    const list: Particle[] = [];
    const centerX = SCREEN_WIDTH / 2;
    const centerY = 200;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      list.push({
        id: i,
        startX: centerX + randomIn(-60, 60),
        startY: centerY,
        color: COLORS_LIST[i % COLORS_LIST.length],
        size: randomIn(6, 12),
        delay: randomIn(0, 300),
        angle: randomIn(0, 360),
        distance: randomIn(60, 140),
      });
    }
    return list;
  }, []);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {particles.map((p) => (
        <ConfettiParticle key={p.id} particle={p} />
      ))}
    </View>
  );
}

function ConfettiParticle({ particle }: { particle: Particle }) {
  const progress = useSharedValue(0);

  useEffect(() => {
    progress.value = withDelay(
      particle.delay,
      withTiming(1, { duration: DURATION })
    );
  }, [particle.delay, progress]);

  const style = useAnimatedStyle(() => {
    const angleRad = (particle.angle * Math.PI) / 180;
    const dx = Math.cos(angleRad) * particle.distance * progress.value;
    const dy = -Math.abs(Math.sin(angleRad)) * particle.distance * progress.value - 40 * progress.value;
    const rotate = progress.value * 720;
    return {
      position: 'absolute' as const,
      left: particle.startX,
      top: particle.startY,
      width: particle.size,
      height: particle.size,
      backgroundColor: particle.color,
      borderRadius: particle.size / 2,
      transform: [
        { translateX: dx },
        { translateY: dy },
        { rotate: `${rotate}deg` },
      ],
      opacity: 1 - progress.value * 0.9,
    };
  });

  return <Animated.View style={style} />;
}
