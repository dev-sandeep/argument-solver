import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';

const SHAKE_THRESHOLD = 1.8;
const SHAKE_INTERVAL_MS = 800;

/** Shake detection only runs on native; not available on web. */
export function useShakeDetection(onShake: () => void) {
  const lastShakeTime = useRef(0);

  useEffect(() => {
    if (Platform.OS === 'web') return;

    const { Accelerometer } = require('expo-sensors');
    const handleAccelerometer = (data: { x: number; y: number; z: number }) => {
      const { x, y, z } = data;
      const acceleration = Math.sqrt(x * x + y * y + z * z);
      const now = Date.now();
      if (acceleration >= SHAKE_THRESHOLD && now - lastShakeTime.current > SHAKE_INTERVAL_MS) {
        lastShakeTime.current = now;
        onShake();
      }
    };
    Accelerometer.setUpdateInterval(100);
    const sub = Accelerometer.addListener(handleAccelerometer);
    return () => sub.remove();
  }, [onShake]);

  return null;
}
