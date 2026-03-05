import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import Colors from '../constants/Colors';

interface VintageCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: 'default' | 'elevated' | 'inset';
}

// A cream-coloured card with a fine border, evoking old kennel club record sheets
export default function VintageCard({ children, style, variant = 'default' }: VintageCardProps) {
  return (
    <View style={[styles.card, styles[variant], style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.creamLight,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 4,
    padding: 16,
  },
  default: {
    shadowColor: Colors.inkDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  elevated: {
    shadowColor: Colors.inkDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 4,
    borderColor: Colors.borderLight,
  },
  inset: {
    backgroundColor: Colors.creamDark,
    shadowColor: 'transparent',
    elevation: 0,
    borderColor: Colors.border,
  },
});
