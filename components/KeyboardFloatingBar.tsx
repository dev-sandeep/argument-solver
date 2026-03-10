import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Keyboard,
  Platform,
} from 'react-native';
import { COLORS } from '../constants/colors';
import { FONTS } from '../constants/typography';
import { useKeyboardFloating } from '../contexts/KeyboardFloatingContext';

/**
 * A small input bar that appears just above the keyboard on mobile when the user
 * is typing. Shows the current input value so it stays visible above the keyboard.
 * Hides when the keyboard is dismissed.
 */
export function KeyboardFloatingBar() {
  const { value, placeholder } = useKeyboardFloating();
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (Platform.OS === 'web') return;

    const showSub = Keyboard.addListener('keyboardDidShow', (e) => {
      setKeyboardHeight(e.endCoordinates.height);
      setVisible(true);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
      setVisible(false);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const displayText = value.trim() || placeholder;
  if (
    Platform.OS === 'web' ||
    !visible ||
    keyboardHeight === 0 ||
    !displayText
  ) {
    return null;
  }

  return (
    <View
      style={[
        styles.bar,
        {
          bottom: keyboardHeight,
        },
      ]}
      pointerEvents="none"
    >
      <Text style={styles.text} numberOfLines={1}>
        {value.trim() || placeholder}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 44,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingHorizontal: 16,
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  text: {
    fontFamily: FONTS.bodyRegular,
    fontSize: 15,
    color: COLORS.text,
  },
});
