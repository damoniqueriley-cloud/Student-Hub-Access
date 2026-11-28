/**
 * ============================================================================
 *  ECC STUDENT SUCCESS HUB  --  EmptyState (empty / error placeholder)
 *  Course   : CSYS2101 - Introduction to Mobile Application Development
 *
 *  AUTHORS & CONTRIBUTIONS
 *  ---------------------------------------------------------------
 *  Member 3 - Kemario Bailey : Built empty, error and no-results states
 *  ---------------------------------------------------------------
 *
 *  WHAT THIS FILE DOES:
 *  One reusable component for every "nothing to show" situation:
 *   - Announcements: error (with Try again), no search results, empty feed
 *   - Task Planner: no tasks / no active / no completed
 *  It displays an icon, a bold title, a supporting message and an optional
 *  action button - keeping all screen states visually consistent.
 * ============================================================================
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../theme/ThemeContext';
import AppButton from './AppButton';

/**
 * @param {object} props
 * @param {string} props.icon Ionicons name (e.g. 'cloud-offline-outline')
 * @param {string} props.title short headline
 * @param {string} [props.message] supporting sentence
 * @param {string} [props.actionLabel] optional button text
 * @param {() => void} [props.onAction] optional button handler
 * @param {boolean} [props.compact] tighter spacing for inline usage
 */
export default function EmptyState({
  icon,
  title,
  message,
  actionLabel,
  onAction,
  compact = false,
}) {
  const { colors } = useTheme();

  return (
    <View
      style={[styles.container, compact && styles.containerCompact]}
      accessibilityRole="text"
    >
      {/* Icon inside a soft colored circle draws the eye. */}
      <View
        style={[styles.iconCircle, { backgroundColor: colors.surfaceAlt }]}
      >
        <Ionicons name={icon} size={compact ? 26 : 34} color={colors.subtext} />
      </View>

      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      {message ? (
        <Text style={[styles.message, { color: colors.subtext }]}>
          {message}
        </Text>
      ) : null}

      {actionLabel && onAction ? (
        <AppButton
          label={actionLabel}
          onPress={onAction}
          variant="primary"
          style={styles.action}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  containerCompact: {
    paddingVertical: 24,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    textAlign: 'center',
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 6,
    maxWidth: 320,
  },
  action: {
    marginTop: 18,
    minWidth: 180,
  },
});
