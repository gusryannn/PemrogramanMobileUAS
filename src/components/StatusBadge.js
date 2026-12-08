import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../data/menuData';

const BADGE_VARIANTS = {
  success: { bg: '#D1FAE5', text: '#059669' },
  warning: { bg: '#FEF3C7', text: '#D97706' },
  info: { bg: '#DBEAFE', text: '#1D4ED8' },
  danger: { bg: '#FEE2E2', text: '#DC2626' },
  neutral: { bg: COLORS.grayLight, text: COLORS.textSecondary },
};

/**
 * Semantic status pill badge following docs/brand-guide.md.
 */
export default function StatusBadge({ label, variant = 'neutral', bg, color, style }) {
  const palette = BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral;
  const resolvedBg = bg || palette.bg;
  const resolvedColor = color || palette.text;

  return (
    <View style={[styles.badge, { backgroundColor: resolvedBg }, style]}>
      <Text style={[styles.label, { color: resolvedColor }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  label: {
    fontSize: 11,
    fontWeight: '800',
  },
});
