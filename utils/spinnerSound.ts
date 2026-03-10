import { Platform } from 'react-native';

/**
 * Spinner sound effects. Native: try local assets first (offline), then remote. Web: remote URIs.
 */
const SPIN_SOURCE = require('../assets/spin.mp3');
const WINNER_SOURCE = require('../assets/winner.mp3');
const SPIN_URI = 'https://cdn.mixkit.co/sfx/preview/mixkit-whoosh-1036.mp3';
const WINNER_URI = 'https://cdn.mixkit.co/sfx/preview/mixkit-winning-chimes-2015.mp3';

let audioModeSet = false;

/**
 * Call early (e.g. on app mount) so audio is ready before first user tap.
 * No-op on web.
 */
export async function initSpinnerSound(): Promise<void> {
  if (Platform.OS === 'web') return;
  if (audioModeSet) return;
  try {
    const { Audio } = require('expo-av');
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      shouldDuckAndroid: true,
      playThroughEarpieceAndroid: false,
    });
    audioModeSet = true;
    if (__DEV__) console.log('[SpinnerSound] Audio mode set');
  } catch (e) {
    if (__DEV__) console.warn('[SpinnerSound] setAudioModeAsync failed', e);
  }
}

async function ensureAudioMode(): Promise<void> {
  await initSpinnerSound();
}

function playSoundWeb(uri: string, volume = 0.6) {
  if (typeof window === 'undefined') return;
  const audio = new window.Audio();
  audio.volume = Math.min(1, Math.max(0, volume));
  audio.src = uri;
  audio.play().catch((e) => {
    if (__DEV__) console.warn('[SpinnerSound] Web play failed', e);
  });
}

async function playSoundNative(
  source: number | { uri: string },
  fallbackUri: string,
  volume = 0.6
) {
  const { Audio } = require('expo-av');
  await ensureAudioMode();
  const vol = Math.min(1, Math.max(0, volume));

  const tryPlay = async (src: number | { uri: string }) => {
    const { sound } = await Audio.Sound.createAsync(
      src,
      { shouldPlay: false, volume: vol },
      null,
      typeof src === 'number'
    );
    sound.setOnPlaybackStatusUpdate((status: { didJustFinish?: boolean; isLoaded?: boolean }) => {
      if (status.isLoaded && status.didJustFinish) {
        sound.unloadAsync().catch(() => {});
      }
    });
    await sound.playAsync();
    setTimeout(() => sound.unloadAsync().catch(() => {}), 4000);
  };

  try {
    await tryPlay(source);
  } catch (e) {
    if (__DEV__) console.warn('[SpinnerSound] Native play (local) failed, trying remote', e);
    try {
      await tryPlay({ uri: fallbackUri });
    } catch (e2) {
      if (__DEV__) console.warn('[SpinnerSound] Native play failed', fallbackUri, e2);
    }
  }
}

export function playSpinStartSound() {
  if (Platform.OS === 'web') {
    playSoundWeb(SPIN_URI, 0.6);
  } else {
    playSoundNative(SPIN_SOURCE, SPIN_URI, 0.6);
  }
}

export function playSpinEndSound() {
  if (Platform.OS === 'web') {
    playSoundWeb(WINNER_URI, 0.7);
  } else {
    playSoundNative(WINNER_SOURCE, WINNER_URI, 0.7);
  }
}
