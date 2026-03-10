import { useCallback, useRef, useState } from 'react';
import { Platform, Animated } from 'react-native';
import { getRotationForWinner, getWinnerIndexFromRotation, getEdgeNudge } from '../utils/wheelMath';
import {
  getBestOfThreeWinnerIndices,
  resolveBestOfThree,
  pickRandomWinnerIndex,
} from '../utils/randomWinner';

const SPIN_DURATION_MS = 5000;
const FULL_TURNS_MIN = 5;
const FULL_TURNS_MAX = 8;

export type SpinMode = 'single' | 'bestOf3';

// Web: use React Native Animated (Reanimated can break on Expo web)
function useWheelSpinWeb(optionCount: number, mode: SpinMode) {
  const rotationAnim = useRef(new Animated.Value(0)).current;
  const rotationDegRef = useRef(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [winnerIndex, setWinnerIndex] = useState<number | null>(null);
  const [bestOf3Indices, setBestOf3Indices] = useState<[number, number, number] | null>(null);
  const onSpinEndRef = useRef<((winner: string, isBestOf3?: boolean) => void) | null>(null);

  const startSpin = useCallback(
    (options: string[], onEnd?: (winner: string, isBestOf3?: boolean) => void, modeOverride?: SpinMode) => {
      if (optionCount < 2 || options.length < 2) return;
      if (isSpinning) return;

      const effectiveMode = modeOverride ?? mode;
      onSpinEndRef.current = onEnd ?? null;
      setIsSpinning(true);
      setWinnerIndex(null);
      setBestOf3Indices(null);

      let finalWinnerIndex: number;
      const fullTurns = FULL_TURNS_MIN + Math.floor(Math.random() * (FULL_TURNS_MAX - FULL_TURNS_MIN + 1));

      if (effectiveMode === 'bestOf3') {
        const indices = getBestOfThreeWinnerIndices(optionCount);
        setBestOf3Indices(indices);
        finalWinnerIndex = resolveBestOfThree(indices);
      } else {
        finalWinnerIndex = pickRandomWinnerIndex(optionCount);
      }

      const finalRotation = getRotationForWinner(finalWinnerIndex, optionCount, fullTurns);
      const currentRotation = rotationDegRef.current;
      let targetRotation = currentRotation + finalRotation;
      targetRotation += getEdgeNudge(targetRotation, optionCount);

      Animated.timing(rotationAnim, {
        toValue: targetRotation,
        duration: SPIN_DURATION_MS,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) {
          rotationDegRef.current = targetRotation;
          const actualWinnerIndex = getWinnerIndexFromRotation(targetRotation, optionCount);
          setWinnerIndex(actualWinnerIndex);
          setIsSpinning(false);
          if (onSpinEndRef.current && options[actualWinnerIndex]) {
            onSpinEndRef.current(options[actualWinnerIndex], effectiveMode === 'bestOf3');
          }
        }
      });
    },
    [optionCount, mode, isSpinning, rotationAnim]
  );

  const resetWinner = useCallback(() => {
    setWinnerIndex(null);
    setBestOf3Indices(null);
  }, []);

  return {
    rotation: undefined,
    rotationAnim,
    isSpinning,
    winnerIndex,
    bestOf3Indices,
    startSpin,
    resetWinner,
  };
}

// Native: use Reanimated (completion runs on UI thread, so we use runOnJS for winner resolution)
function useWheelSpinNative(optionCount: number, mode: SpinMode) {
  const { useSharedValue, withTiming, runOnJS } = require('react-native-reanimated');
  const Easing = require('react-native-reanimated').Easing;
  const rotation = useSharedValue(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [winnerIndex, setWinnerIndex] = useState<number | null>(null);
  const [bestOf3Indices, setBestOf3Indices] = useState<[number, number, number] | null>(null);
  const onSpinEndRef = useRef<((winner: string, isBestOf3?: boolean) => void) | null>(null);

  const finishSpinNative = useCallback(
    (targetRotation: number, optionCountArg: number, options: string[], isBestOf3: boolean) => {
      const actualWinnerIndex = getWinnerIndexFromRotation(targetRotation, optionCountArg);
      setWinnerIndex(actualWinnerIndex);
      setIsSpinning(false);
      if (onSpinEndRef.current && options[actualWinnerIndex]) {
        onSpinEndRef.current(options[actualWinnerIndex], isBestOf3);
      }
    },
    []
  );

  const startSpin = useCallback(
    (options: string[], onEnd?: (winner: string, isBestOf3?: boolean) => void, modeOverride?: SpinMode) => {
      if (optionCount < 2 || options.length < 2) return;
      if (isSpinning) return;

      const effectiveMode = modeOverride ?? mode;
      onSpinEndRef.current = onEnd ?? null;
      setIsSpinning(true);
      setWinnerIndex(null);
      setBestOf3Indices(null);

      let finalWinnerIndex: number;
      const fullTurns = FULL_TURNS_MIN + Math.floor(Math.random() * (FULL_TURNS_MAX - FULL_TURNS_MIN + 1));

      if (effectiveMode === 'bestOf3') {
        const indices = getBestOfThreeWinnerIndices(optionCount);
        setBestOf3Indices(indices);
        finalWinnerIndex = resolveBestOfThree(indices);
      } else {
        finalWinnerIndex = pickRandomWinnerIndex(optionCount);
      }

      const finalRotation = getRotationForWinner(finalWinnerIndex, optionCount, fullTurns);
      const currentRotation = rotation.value;
      let targetRotation = currentRotation + finalRotation;
      targetRotation += getEdgeNudge(targetRotation, optionCount);

      rotation.value = withTiming(
        targetRotation,
        {
          duration: SPIN_DURATION_MS,
          easing: Easing.bezier(0.25, 0.1, 0.25, 1),
        },
        (finished) => {
          if (finished) {
            runOnJS(finishSpinNative)(
              targetRotation,
              optionCount,
              options,
              effectiveMode === 'bestOf3'
            );
          }
        }
      );
    },
    [optionCount, mode, isSpinning, rotation, finishSpinNative]
  );

  const resetWinner = useCallback(() => {
    setWinnerIndex(null);
    setBestOf3Indices(null);
  }, []);

  return {
    rotation,
    rotationAnim: undefined,
    isSpinning,
    winnerIndex,
    bestOf3Indices,
    startSpin,
    resetWinner,
  };
}

export function useWheelSpin(optionCount: number, mode: SpinMode) {
  if (Platform.OS === 'web') {
    return useWheelSpinWeb(optionCount, mode);
  }
  return useWheelSpinNative(optionCount, mode);
}
