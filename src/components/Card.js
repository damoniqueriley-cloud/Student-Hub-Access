/**
 * ============================================================================
 *  ECC STUDENT SUCCESS HUB  --  Card (reusable surface container)
 *  Course   : CSYS2101 - Introduction to Mobile Application Development
 *
 *  AUTHORS & CONTRIBUTIONS
 *  ---------------------------------------------------------------
 *  Member 1 - Damonique Riley : Reusable component library
 *  ---------------------------------------------------------------
 *
 *  WHAT THIS FILE DOES:
 *  A simple themed container used across the app for cards (tasks,
 *  announcements, stats, About section). Supports an optional press
 *  handler with a subtle opacity response. Flexbox paddings and radius
 *  come from this single place so screens stay visually consistent
 *  (mobile-friendly design requirement).
 * ============================================================================
 */

import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { useTheme } from '../theme/ThemeContext';

/**
 * @param {object} props
 * @param {React.ReactNode} props.children content rendered inside the card
 * @param {() => void} [props.onPress] makes the card pressable
 * @param {string} [props.accessibilityLabel] label for pressable cards
 * @param {object} [props.style] extra container style
 */
export default function Card({ children, onPress, accessibilityLabel, style }) {
  const { colors } = useTheme();

  // Non-interactive card: plain view.
  if (!onPress) {
    return (
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
          style,
        ]}
      >
        {children}
      </View>
    );
  }

  // Interactive card: pressable with opacity feedback.
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.border },
        pressed && styles.pressed,
        style,
      ]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 16,
  },
  pressed: {
    opacity: 0.85,
  },
});
