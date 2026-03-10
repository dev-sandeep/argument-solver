import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Platform,
} from 'react-native';
import { COLORS, MIN_OPTIONS } from '../constants/colors';
import { FONTS } from '../constants/typography';
import { useKeyboardFloating } from '../contexts/KeyboardFloatingContext';

export interface OptionItem {
  id: string;
  label: string;
}

interface OptionListProps {
  options: OptionItem[];
  onRemove: (id: string) => void;
  onEdit: (id: string, newLabel: string) => void;
  canRemove: boolean;
}

const EDIT_PLACEHOLDER = 'Option name';

export function OptionList({ options, onRemove, onEdit, canRemove }: OptionListProps) {
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [editValue, setEditValue] = React.useState('');
  const { setFloatingInput, clearFloatingInput } = useKeyboardFloating();

  const startEdit = (item: OptionItem) => {
    setEditingId(item.id);
    setEditValue(item.label);
  };

  const submitEdit = (id: string) => {
    const trimmed = editValue.trim();
    if (trimmed) {
      onEdit(id, trimmed);
    }
    setEditingId(null);
    setEditValue('');
    if (Platform.OS !== 'web') clearFloatingInput();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Options ({options.length})</Text>
      <View style={styles.list}>
        {options.map((item) => (
          <View key={item.id} style={styles.row}>
            {editingId === item.id ? (
              <TextInput
                style={styles.input}
                value={editValue}
                onChangeText={(v) => {
                  setEditValue(v);
                  if (Platform.OS !== 'web') setFloatingInput(v, EDIT_PLACEHOLDER);
                }}
                onFocus={() => Platform.OS !== 'web' && setFloatingInput(editValue, EDIT_PLACEHOLDER)}
                onBlur={() => submitEdit(item.id)}
                onSubmitEditing={() => submitEdit(item.id)}
                autoFocus
                selectTextOnFocus
                placeholder={EDIT_PLACEHOLDER}
                placeholderTextColor={COLORS.textSecondary}
              />
            ) : (
              <TouchableOpacity
                style={styles.optionChip}
                onPress={() => startEdit(item)}
                activeOpacity={0.7}
              >
                <Text style={styles.optionText} numberOfLines={1}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.removeBtn, !canRemove && styles.removeBtnDisabled]}
              onPress={() => canRemove && onRemove(item.id)}
              disabled={!canRemove}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text style={styles.removeBtnText}>✕</Text>
            </TouchableOpacity>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: 20,
  },
  title: {
    fontFamily: FONTS.body,
    fontSize: 16,
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  list: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  optionChip: {
    flex: 1,
    backgroundColor: COLORS.surface,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  optionText: {
    fontFamily: FONTS.bodyRegular,
    fontSize: 16,
    color: COLORS.text,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.surface,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: COLORS.spinButton,
    fontFamily: FONTS.bodyRegular,
    fontSize: 16,
    color: COLORS.text,
  },
  removeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFE5E5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeBtnDisabled: {
    opacity: 0.4,
  },
  removeBtnText: {
    fontFamily: FONTS.displayBold,
    fontSize: 18,
    color: COLORS.spinButton,
  },
});
