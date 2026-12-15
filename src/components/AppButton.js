import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { COLORS } from '../data/menuData';
import { triggerTapFeedback } from '../utils/feedback';

const BUTTON_VARIANTS = {
  primary: {
    container: {
      backgroundColor: COLORS.primary,
      borderWidth: 0,
      elevation: 2,
    },
    text: { color: COLORS.white },
  },
  secondary: {
    container: {
      backgroundColor: 'transparent',
      borderWidth: 1.5,
      borderColor: COLORS.primary,
    },
    text: { color: COLORS.primary },
  },
  danger: {
    container: {
      backgroundColor: '#FEE2E2',
      borderWidth: 1,
      borderColor: '#FCA5A5',
    },
    text: { color: '#DC2626' },
  },
};

/**
 * Standard CTA button following docs/brand-guide.md (primary, secondary, danger).
 */
export default function AppButton({
  title,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
  textStyle,
}) {
  const palette = BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.primary;

  return (
    <TouchableOpacity
      style={[styles.base, palette.container, disabled && styles.disabled, style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.85}
    >
      {loading ? (
        <ActivityIndicator size="small" color={palette.text.color} />
      ) : (
        <Text style={[styles.text, palette.text, textStyle]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.55,
  },
  text: {
    fontSize: 15,
    fontWeight: '700',
  },
});
