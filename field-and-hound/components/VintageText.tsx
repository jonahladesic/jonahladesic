import React from 'react';
import { Text, TextStyle, StyleSheet } from 'react-native';
import Colors from '../constants/Colors';

// Typography presets for the Spot app — vintage kennel-club aesthetic

interface VintageTextProps {
  children: React.ReactNode;
  style?: TextStyle | TextStyle[];
  numberOfLines?: number;
}

export function Display({ children, style, numberOfLines }: VintageTextProps) {
  return (
    <Text style={[styles.display, style]} numberOfLines={numberOfLines}>
      {children}
    </Text>
  );
}

export function Heading({ children, style, numberOfLines }: VintageTextProps) {
  return (
    <Text style={[styles.heading, style]} numberOfLines={numberOfLines}>
      {children}
    </Text>
  );
}

export function Subheading({ children, style, numberOfLines }: VintageTextProps) {
  return (
    <Text style={[styles.subheading, style]} numberOfLines={numberOfLines}>
      {children}
    </Text>
  );
}

export function Body({ children, style, numberOfLines }: VintageTextProps) {
  return (
    <Text style={[styles.body, style]} numberOfLines={numberOfLines}>
      {children}
    </Text>
  );
}

export function Caption({ children, style, numberOfLines }: VintageTextProps) {
  return (
    <Text style={[styles.caption, style]} numberOfLines={numberOfLines}>
      {children}
    </Text>
  );
}

// ALL CAPS label with letter-spacing — used for section headers, group labels, etc.
export function Label({ children, style, numberOfLines }: VintageTextProps) {
  return (
    <Text style={[styles.label, style]} numberOfLines={numberOfLines}>
      {typeof children === 'string' ? children.toUpperCase() : children}
    </Text>
  );
}

const styles = StyleSheet.create({
  display: {
    fontSize: 32,
    fontWeight: '700',
    color: Colors.inkDark,
    letterSpacing: 0.5,
    lineHeight: 38,
  },
  heading: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.inkDark,
    letterSpacing: 0.3,
    lineHeight: 28,
  },
  subheading: {
    fontSize: 17,
    fontWeight: '600',
    color: Colors.inkDark,
    letterSpacing: 0.2,
    lineHeight: 22,
  },
  body: {
    fontSize: 15,
    fontWeight: '400',
    color: Colors.inkMid,
    letterSpacing: 0.3,
    lineHeight: 23,
  },
  caption: {
    fontSize: 12,
    fontWeight: '400',
    color: Colors.inkLight,
    letterSpacing: 0.3,
    lineHeight: 17,
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.inkLight,
    letterSpacing: 2.5,
    lineHeight: 16,
  },
});
