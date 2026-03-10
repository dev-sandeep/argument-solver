import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  Keyboard,
  Platform,
} from 'react-native';
import { COLORS, MAX_OPTIONS } from '../constants/colors';
import { FONTS } from '../constants/typography';
import { useKeyboardFloating } from '../contexts/KeyboardFloatingContext';

interface AddOptionInputProps {
  onAdd: (label: string) => void;
  optionCount: number;
}

const PLACEHOLDER = 'Add option...';

export function AddOptionInput({ onAdd, optionCount }: AddOptionInputProps) {
  const [value, setValue] = useState('');
  const canAdd = optionCount < MAX_OPTIONS;
  const { setFloatingInput, clearFloatingInput } = useKeyboardFloating();

  const handleAdd = () => {
    const trimmed = value.trim();
    if (!trimmed) return;
    if (!canAdd) return;
    onAdd(trimmed);
    setValue('');
    clearFloatingInput();
    Keyboard.dismiss();
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={(v) => {
          setValue(v);
          if (Platform.OS !== 'web') setFloatingInput(v, PLACEHOLDER);
        }}
        onFocus={() => Platform.OS !== 'web' && setFloatingInput(value, PLACEHOLDER)}
        onBlur={() => Platform.OS !== 'web' && clearFloatingInput()}
        placeholder={PLACEHOLDER}
        placeholderTextColor={COLORS.textSecondary}
        onSubmitEditing={handleAdd}
        returnKeyType="done"
        maxLength={40}
        editable={canAdd}
      />
      <TouchableOpacity
        style={[styles.button, (!canAdd || !value.trim()) && styles.buttonDisabled]}
        onPress={handleAdd}
        disabled={!canAdd || !value.trim()}
        activeOpacity={0.8}
      >
        <Text style={styles.buttonText}>Add</Text>
      </TouchableOpacity>
      {optionCount >= MAX_OPTIONS && (
        <Text style={styles.hint}>Max {MAX_OPTIONS} options</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 20,
    marginTop: 8,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.surface,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    fontFamily: FONTS.bodyRegular,
    fontSize: 16,
    color: COLORS.text,
  },
  button: {
    backgroundColor: COLORS.spinButton,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  buttonText: {
    fontFamily: FONTS.display,
    color: COLORS.surface,
    fontSize: 16,
  },
  hint: {
    position: 'absolute',
    bottom: -18,
    left: 20,
    fontFamily: FONTS.bodyRegular,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
});
