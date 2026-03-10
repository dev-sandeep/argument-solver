import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  Fredoka_600SemiBold,
  Fredoka_700Bold,
} from '@expo-google-fonts/fredoka';
import { Bangers_400Regular } from '@expo-google-fonts/bangers';
import {
  Nunito_400Regular,
  Nunito_600SemiBold,
} from '@expo-google-fonts/nunito';
import { ErrorBoundary } from './components/ErrorBoundary';
import { KeyboardFloatingBar } from './components/KeyboardFloatingBar';
import { KeyboardFloatingProvider } from './contexts/KeyboardFloatingContext';
import { SpinnerWheel } from './components/SpinnerWheel';
import { OptionList, OptionItem } from './components/OptionList';
import { AddOptionInput } from './components/AddOptionInput';
import { SpinButton } from './components/SpinButton';
import { ResultModal } from './components/ResultModal';
import { useWheelSpin, SpinMode } from './hooks/useWheelSpin';
import { useShakeDetection } from './hooks/useShakeDetection';
import { useBackgroundSound } from './hooks/useBackgroundSound';
import { getRandomFunnyMessage } from './utils/randomWinner';
import { playSpinStartSound, playSpinEndSound, initSpinnerSound } from './utils/spinnerSound';
import { COLORS, MIN_OPTIONS, FUNNY_MESSAGES } from './constants/colors';
import { FONTS } from './constants/typography';

function generateId() {
  return Math.random().toString(36).slice(2, 11);
}

const DEFAULT_OPTIONS: OptionItem[] = [
  { id: generateId(), label: 'Pizza' },
  { id: generateId(), label: 'Burger' },
];

function App() {
  const [options, setOptions] = useState<OptionItem[]>(DEFAULT_OPTIONS);
  const [modalVisible, setModalVisible] = useState(false);
  const [lastWinner, setLastWinner] = useState<string | null>(null);
  const [lastFunnyMessage, setLastFunnyMessage] = useState<string>('');
  const [lastWasBestOf3, setLastWasBestOf3] = useState(false);

  const optionLabels = useMemo(() => options.map((o) => o.label), [options]);
  const optionCount = options.length;

  useEffect(() => {
    initSpinnerSound();
  }, []);

  const {
    rotation,
    rotationAnim,
    isSpinning,
    winnerIndex,
    startSpin,
    resetWinner,
  } = useWheelSpin(optionCount, 'single');

  const handleSpinEnd = useCallback((winner: string, isBestOf3?: boolean) => {
    playSpinEndSound();
    if (Platform.OS !== 'web') {
      const Haptics = require('expo-haptics');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    setLastWinner(winner);
    setLastWasBestOf3(!!isBestOf3);
    setLastFunnyMessage(getRandomFunnyMessage(FUNNY_MESSAGES));
    setModalVisible(true);
  }, []);

  const handleSpinPress = useCallback(() => {
    if (optionCount < MIN_OPTIONS) return;
    if (isSpinning) return;
    playSpinStartSound();
    if (Platform.OS !== 'web') {
      const Haptics = require('expo-haptics');
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
    startSpin(optionLabels, handleSpinEnd);
  }, [optionCount, isSpinning, optionLabels, startSpin, handleSpinEnd]);

  const handleSpinAgain = useCallback(() => {
    setModalVisible(false);
    resetWinner();
    setLastWinner(null);
    handleSpinPress();
  }, [resetWinner, handleSpinPress]);

  const handleShake = useCallback(() => {
    if (modalVisible) return;
    handleSpinPress();
  }, [modalVisible, handleSpinPress]);

  useShakeDetection(handleShake);
  useBackgroundSound();

  const handleAddOption = useCallback((label: string) => {
    const trimmed = label.trim();
    if (!trimmed) return;
    const exists = options.some((o) => o.label.toLowerCase() === trimmed.toLowerCase());
    if (exists) {
      Alert.alert('Duplicate', 'This option already exists.');
      return;
    }
    setOptions((prev) => [...prev, { id: generateId(), label: trimmed }]);
  }, [options]);

  const handleRemoveOption = useCallback((id: string) => {
    if (options.length <= MIN_OPTIONS) return;
    setOptions((prev) => prev.filter((o) => o.id !== id));
  }, [options.length]);

  const handleEditOption = useCallback((id: string, newLabel: string) => {
    const trimmed = newLabel.trim();
    if (!trimmed) return;
    const duplicate = options.some(
      (o) => o.id !== id && o.label.toLowerCase() === trimmed.toLowerCase()
    );
    if (duplicate) {
      Alert.alert('Duplicate', 'This option already exists.');
      return;
    }
    setOptions((prev) =>
      prev.map((o) => (o.id === id ? { ...o, label: trimmed } : o))
    );
  }, [options]);

  const handleCloseModal = useCallback(() => {
    setModalVisible(false);
    resetWinner();
    setLastWinner(null);
  }, [resetWinner]);

  const handleBestOf3FromModal = useCallback(() => {
    setModalVisible(false);
    resetWinner();
    startSpin(optionLabels, handleSpinEnd, 'bestOf3');
  }, [resetWinner, startSpin, optionLabels, handleSpinEnd]);

  const canRemove = optionCount > MIN_OPTIONS;
  const canSpin = optionCount >= MIN_OPTIONS && !isSpinning;

  if (optionCount < 2) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.safe}>
          <View style={styles.container}>
            <Text style={styles.errorText}>Add at least 2 options to spin.</Text>
          </View>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
    <KeyboardFloatingProvider>
    <SafeAreaView style={styles.safe} edges={['top']}>
      <StatusBar style="dark" />
      <KeyboardFloatingBar />
      <KeyboardAvoidingView
        style={styles.safe}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          keyboardDismissMode="on-drag"
        >
          <Text style={styles.header}>1-Tap Argument Solver</Text>
          <Text style={styles.subheader}>Shake phone to spin</Text>

          <SpinnerWheel
            options={optionLabels}
            rotation={rotation}
            rotationAnim={rotationAnim}
          />

          <OptionList
            options={options}
            onRemove={handleRemoveOption}
            onEdit={handleEditOption}
            canRemove={canRemove}
          />
          <AddOptionInput onAdd={handleAddOption} optionCount={optionCount} />

          <View style={styles.spinRow}>
            <SpinButton
              onPress={handleSpinPress}
              disabled={!canSpin}
              label="Resolve Fight"
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <ResultModal
        visible={modalVisible}
        winner={lastWinner ?? ''}
        funnyMessage={lastFunnyMessage}
        isBestOf3={lastWasBestOf3}
        onSpinAgain={handleSpinAgain}
        onShare={() => {}}
        onBestOf3={handleBestOf3FromModal}
        onClose={handleCloseModal}
      />
    </SafeAreaView>
    </KeyboardFloatingProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
    alignItems: 'center',
  },
  header: {
    fontFamily: FONTS.display,
    fontSize: 26,
    color: COLORS.text,
    marginTop: 12,
    marginBottom: 4,
  },
  subheader: {
    fontFamily: FONTS.body,
    fontSize: 15,
    color: COLORS.textSecondary,
    marginBottom: 16,
  },
  spinRow: {
    marginTop: 24,
  },
  errorText: {
    fontFamily: FONTS.body,
    fontSize: 18,
    color: COLORS.textSecondary,
  },
});

// Wrap in ErrorBoundary so we see errors on screen (e.g. web)
function Root() {
  const [fontsLoaded] = useFonts({
    Bangers_400Regular,
    Fredoka_600SemiBold,
    Fredoka_700Bold,
    Nunito_400Regular,
    Nunito_600SemiBold,
  });

  if (!fontsLoaded) {
    return null;
  }

  return (
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  );
}

export default Root;
