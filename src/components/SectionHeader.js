/**
 * ============================================================================
 *  ECC STUDENT SUCCESS HUB  --  SectionHeader (title + optional action link)
 *  Course   : CSYS2101 - Introduction to Mobile Application Development
 *
 *  AUTHORS & CONTRIBUTIONS
 *  ---------------------------------------------------------------
 *  Member 1 - Damonique Riley : Reusable component library
 *  ---------------------------------------------------------------
 *
 *  WHAT THIS FILE DOES:
 *  Renders a bold section title with an optional "View all" style action
 *  on the right (Flexbox row). Used on the Dashboard to link to the full
 *  Tasks and Announcements screens - satisfying "Provide working links to
 *  the full Tasks and Announcements screens".
 * ============================================================================
 */

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../theme/ThemeContext';

/**
 * @param {object} props
 * @param {string} props.title section title
 * @param {string} [props.actionLabel] text for the right-hand link
 * @param {() => void} [props.onAction] called when the link is pressed
 */
export default function SectionHeader({ title, actionLabel, onAction }) {
  const { colors } = useTheme();

  return (
    <View style={styles.row}>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>

      {actionLabel && onAction ? (
        <Pressable
          onPress={onAction}
          accessibilityRole="link"
          accessibilityLabel={actionLabel}
          hitSlop={8}
          style={({ pressed }) => [styles.action, pressed && { opacity: 0.6 }]}
        >
          <Text style={[styles.actionText, { color: colors.primary }]}>
            {actionLabel}
          </Text>
          <Ionicons
            name="chevron-forward"
            size={14}
            color={colors.primary}
          />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    marginBottom: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44, // accessible touch target
    paddingHorizontal: 4,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '700',
    marginRight: 2,
  },
});
