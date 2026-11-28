/**
 * ============================================================================
 *  ECC STUDENT SUCCESS HUB  --  AppButton (reusable button)
 *  Course   : CSYS2101 - Introduction to Mobile Application Development
 *
 *  AUTHORS & CONTRIBUTIONS
 *  ---------------------------------------------------------------
 *  Member 1 - Damonique Riley : Built the reusable component library
 *  ---------------------------------------------------------------
 *
 *  WHAT THIS FILE DOES:
 *  A themed, accessible button reused on every screen (rubric:
 *  "reusable components" and "suitable touch targets").
 *
 *  - Press feedback: scales to 96% on press-in and springs back on
 *    press-out - this is one of the app's required MICRO-INTERACTIONS.
 *  - Variants: primary (blue), accent (gold), outline, danger.
 *  - Optional loading spinner replaces the label while a save is running.
 *  - Minimum height 52dp and accessibilityLabel on every instance keep
 *    the app friendly for screen readers (accessible labels requirement).
 * ============================================================================
 */

import React, { useRef } from 'react';
import {
  ActivityIndicator,
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../theme/ThemeContext';

/**
 * Render a themed button with press-scale micro-interaction.
 * @param {object} props
 * @param {string} props.label visible text
 * @param {() => void} props.onPress press handler
 * @param {'primary'|'accent'|'outline'|'danger'} [props.variant] color style
 * @param {string} [props.icon] optional Ionicons name rendered before label
 * @param {boolean} [props.loading] shows spinner and blocks presses
 * @param {boolean} [props.disabled] disables interaction
 * @param {string} [props.accessibilityLabel] override for screen readers
 * @param {object} [props.style] extra container style
 */
export default function AppButton({
  label,
  onPress,
  variant = 'primary',
  icon,
  loading = false,
  disabled = false,
  accessibilityLabel,
  style,
}) {
  const { colors } = useTheme();

  // Animated value driving the press-scale micro-interaction (1 = normal).
  const scale = useRef(new Animated.Value(1)).current;

  /** Press-in: shrink slightly to acknowledge the touch. */
  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.96,
      useNativeDriver: true,
      speed: 40,
      bounciness: 0,
    }).start();
  };

  /** Press-out / release: spring back to full size. */
  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      friction: 4,
      tension: 180,
    }).start();
  };

  /** Palette lookup per variant (keeps the styles table small). */
  const palette = {
    primary: { bg: colors.primary, fg: colors.onPrimary, border: 'transparent' },
    accent: { bg: colors.accent, fg: colors.onAccent, border: 'transparent' },
    danger: { bg: colors.danger, fg: '#FFFFFF', border: 'transparent' },
    outline: { bg: 'transparent', fg: colors.primary, border: colors.primary },
  }[variant];

  const isBlocked = disabled || loading;

  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={isBlocked}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={{ disabled: isBlocked, busy: loading }}
        style={[
          styles.button,
          { backgroundColor: palette.bg, borderColor: palette.border },
          isBlocked && styles.blocked,
        ]}
      >
        {loading ? (
          <ActivityIndicator color={palette.fg} />
        ) : (
          <View style={styles.contentRow}>
            {icon ? (
              <Ionicons name={icon} size={18} color={palette.fg} />
            ) : null}
            <Text style={[styles.label, { color: palette.fg }]}>{label}</Text>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 52, // comfortable touch target (>48dp accessibility guideline)
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  blocked: {
    opacity: 0.55,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
