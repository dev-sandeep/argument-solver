import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  Share,
  Platform,
} from 'react-native';
import { Confetti } from './Confetti';
import { getRandomFunnyMessage } from '../utils/randomWinner';
import { FUNNY_MESSAGES } from '../constants/colors';
import { FONTS } from '../constants/typography';

interface ResultModalProps {
  visible: boolean;
  winner: string;
  funnyMessage?: string;
  isBestOf3?: boolean;
  onSpinAgain: () => void;
  onShare: () => void;
  onBestOf3: () => void;
  onClose: () => void;
}

export function ResultModal({
  visible,
  winner,
  funnyMessage,
  isBestOf3,
  onSpinAgain,
  onShare,
  onBestOf3,
  onClose,
}: ResultModalProps) {
  const message = funnyMessage ?? getRandomFunnyMessage(FUNNY_MESSAGES);

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Argument resolved. Winner: ${winner} 🎉`,
        title: '1-Tap Argument Solver',
      });
      onShare();
    } catch (_) {
      // user cancelled or share not available
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.overlay}
        activeOpacity={1}
        onPress={onClose}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={(e) => e.stopPropagation()}
          style={styles.card}
        >
          {visible && Platform.OS !== 'web' && <Confetti />}
          <Text style={styles.title}>Winner</Text>
          <Text style={styles.winner}>{winner.toUpperCase()}</Text>
          <Text style={styles.funny}>{message}</Text>
          {isBestOf3 && (
            <Text style={styles.badge}>Best of 3</Text>
          )}
          <View style={styles.buttons}>
            <TouchableOpacity style={styles.primaryButton} onPress={onSpinAgain}>
              <Text style={styles.primaryButtonText}>Spin Again</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondaryButton} onPress={handleShare}>
              <Text style={styles.secondaryButtonText}>Share Result</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.tertiaryButton} onPress={onBestOf3}>
              <Text style={styles.tertiaryButtonText}>Best of 3</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 28,
    width: '100%',
    maxWidth: 340,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  title: {
    fontFamily: FONTS.body,
    fontSize: 18,
    color: '#636E72',
    marginBottom: 4,
  },
  winner: {
    fontFamily: FONTS.displayBold,
    fontSize: 30,
    color: '#2D3436',
    marginBottom: 8,
    letterSpacing: 1,
  },
  funny: {
    fontFamily: FONTS.bodyRegular,
    fontSize: 14,
    color: '#636E72',
    fontStyle: 'italic',
    marginBottom: 8,
    textAlign: 'center',
  },
  badge: {
    fontFamily: FONTS.display,
    fontSize: 12,
    color: '#B983FF',
    marginBottom: 16,
  },
  buttons: {
    width: '100%',
    gap: 10,
  },
  primaryButton: {
    backgroundColor: '#FF6B6B',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  primaryButtonText: {
    fontFamily: FONTS.display,
    color: '#FFFFFF',
    fontSize: 17,
  },
  secondaryButton: {
    backgroundColor: '#F8F9FA',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#DFE6E9',
  },
  secondaryButtonText: {
    fontFamily: FONTS.body,
    color: '#2D3436',
    fontSize: 16,
  },
  tertiaryButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  tertiaryButtonText: {
    fontFamily: FONTS.body,
    color: '#4D96FF',
    fontSize: 15,
  },
});
