import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';

/**
 * Plays a looping background sound when the app is open.
 * Uses a calm, royalty-free track (Mixkit - free for use).
 */
const BACKGROUND_SOUND_URI =
  'https://cdn.mixkit.co/music/preview/mixkit-serene-view-443.mp3';

export function useBackgroundSound() {
  const soundRef = useRef<{ unloadAsync: () => Promise<void> } | null>(null);
  const isPlayingRef = useRef(false);

  useEffect(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      // Web: use HTML5 Audio for simple looping background
      const audio = new window.Audio();
      audio.loop = true;
      audio.volume = 0.25;
      audio.src = BACKGROUND_SOUND_URI;
      const play = () => {
        audio.play().catch(() => {});
      };
      play();
      soundRef.current = {
        unloadAsync: async () => {
          audio.pause();
          audio.src = '';
        },
      };
      return () => {
        audio.pause();
        audio.src = '';
      };
    }

    // Native: use expo-av for proper background audio mode
    let mounted = true;
    (async () => {
      try {
        const { Audio } = require('expo-av');
        await Audio.setAudioModeAsync({
          playsInSilentModeIOS: true,
          staysActiveInBackground: true,
          shouldDuckAndroid: true,
          playThroughEarpieceAndroid: false,
        });
        const { sound } = await Audio.Sound.createAsync(
          { uri: BACKGROUND_SOUND_URI },
          { isLooping: true, volume: 0.25 },
          () => {}
        );
        if (mounted && !isPlayingRef.current) {
          isPlayingRef.current = true;
          soundRef.current = sound;
          await sound.playAsync();
        } else {
          await sound.unloadAsync();
        }
      } catch (_) {
        // Ignore load errors (e.g. no network, unsupported)
      }
    })();
    return () => {
      mounted = false;
      soundRef.current?.unloadAsync?.().catch(() => {});
      soundRef.current = null;
      isPlayingRef.current = false;
    };
  }, []);
}
