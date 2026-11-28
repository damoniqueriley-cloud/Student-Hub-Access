/**
 * ============================================================================
 *  ECC STUDENT SUCCESS HUB  --  PriorityBadge (High / Medium / Low chip)
 *  Course   : CSYS2101 - Introduction to Mobile Application Development
 *
 *  AUTHORS & CONTRIBUTIONS
 *  ---------------------------------------------------------------
 *  Member 2 - Justin Johnson : Task priority visual language
 *  ---------------------------------------------------------------
 *
 *  WHAT THIS FILE DOES:
 *  Renders a small colored chip showing a task's priority. Color mapping:
 *    High   -> danger red,   Medium -> warning gold,   Low -> success green.
 *  Soft background + strong text keeps contrast readable in both themes.
 * ============================================================================
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../theme/ThemeContext';

/**
 * @param {object} props
 * @param {'High'|'Medium'|'Low'} props.priority task priority
 */
export default function PriorityBadge({ priority }) {
  const { colors } = useTheme();

  /** Map each priority to soft bg / strong fg / icon name. */
  const meta = {
    High: { bg: colors.dangerSoft, fg: colors.danger, icon: 'flash' },
    Medium: { bg: colors.warningSoft, fg: colors.warning, icon: 'alert' },
    Low: { bg: colors.successSoft, fg: colors.success, icon: 'leaf' },
  }[priority] ?? { bg: colors.surfaceAlt, fg: colors.subtext, icon: 'help' };

  return (
    <View
      style={[styles.badge, { backgroundColor: meta.bg }]}
      accessibilityLabel={`Priority ${priority}`}
    >
      <Ionicons name={meta.icon} size={11} color={meta.fg} />
      <Text style={[styles.text, { color: meta.fg }]}>{priority}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
  },
});
