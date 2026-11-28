/**
 * ============================================================================
 *  ECC STUDENT SUCCESS HUB  --  FeedbackBanner (success / error toast)
 *  Course   : CSYS2101 - Introduction to Mobile Application Development
 *
 *  AUTHORS & CONTRIBUTIONS
 *  ---------------------------------------------------------------
 *  Member 1 - Damonique Riley : Designed the animated feedback system
 *  ---------------------------------------------------------------
 *
 *  WHAT THIS FILE DOES:
 *  Shows a temporary on-screen message after actions, satisfying the
 *  requirement "provide useful feedback for loading, saving, deleting and
 *  failed actions". Used for: task saved, task deleted, name saved,
 *  validation failed, notifications enabled, etc.
 *
 *  - Slides down from the top with an Animated timing curve.
 *  - Auto-dismisses after 2.6 seconds and notifies the parent (onDone)
 *    so the parent can reset its state.
 *  - Types: success (checkmark), error (alert), info (information).
 * ============================================================================
 */

import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../theme/ThemeContext';

const AUTO_DISMISS_MS = 2600;

/**
 * @param {object} props
 * @param {boolean} props.visible banner is shown while true
 * @param {string} props.message text to display
 * @param {'success'|'error'|'info'} [props.type] controls icon and color
 * @param {() => void} [props.onDone] called when the banner finishes hiding
 */
export default function FeedbackBanner({ visible, message, type = 'info', onDone }) {
  const { colors, isDark } = useTheme();

  // Slide + fade animation values.
  const translateY = useRef(new Animated.Value(-90)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  /**
   * Drive the enter/leave animation whenever `visible` flips, and schedule
   * the automatic dismissal timer. Cleanup cancels timer + animation.
   */
  useEffect(() => {
    let hideTimer = null;
    if (visible) {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: 240,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 1,
          duration: 240,
          useNativeDriver: true,
        }),
      ]).start();

      hideTimer = setTimeout(() => {
        Animated.timing(translateY, {
          toValue: -90,
          duration: 200,
          useNativeDriver: true,
        }).start(() => onDone && onDone());
        Animated.timing(opacity, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }).start();
      }, AUTO_DISMISS_MS);
    }
    return () => {
      if (hideTimer) clearTimeout(hideTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, message]);

  if (!visible) return null;

  /** Accent color + icon per banner type. */
  const meta = {
    success: { color: colors.success, icon: 'checkmark-circle' },
    error: { color: colors.danger, icon: 'alert-circle' },
    info: { color: colors.primary, icon: 'information-circle' },
  }[type];

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
      style={[
        styles.banner,
        {
          backgroundColor: isDark ? colors.surface : colors.text,
          opacity,
          transform: [{ translateY }],
        },
      ]}
    >
      <Ionicons name={meta.icon} size={20} color={meta.color} />
      <Text style={[styles.message, { color: isDark ? colors.text : colors.background }]}>
        {message}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    top: 52,
    left: 16,
    right: 16,
    zIndex: 100,
    elevation: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  message: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 19,
  },
});
