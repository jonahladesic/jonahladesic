import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { RarityTier, RARITY_COLORS } from '../constants/Breeds';
import Colors from '../constants/Colors';

interface RarityBadgeProps {
  rarity: RarityTier;
}

// Small stamp-style badge showing rarity tier
export default function RarityBadge({ rarity }: RarityBadgeProps) {
  const color = RARITY_COLORS[rarity];
  return (
    <View style={[styles.badge, { borderColor: color }]}>
      <Text style={[styles.text, { color }]}>
        {rarity.toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderWidth: 1,
    borderRadius: 2,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  text: {
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.8,
  },
});
