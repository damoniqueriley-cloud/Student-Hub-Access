/**
 * ============================================================================
 *  ECC STUDENT SUCCESS HUB  --  AnnouncementDetailsScreen (full article)
 *  Course   : CSYS2101 - Introduction to Mobile Application Development
 *
 *  AUTHORS & CONTRIBUTIONS
 *  ---------------------------------------------------------------
 *  Member 3 - Kemario Bailey : Details layout and navigation parameter handling
 *  ---------------------------------------------------------------
 *
 *  WHAT THIS FILE DOES:
 *  Shows the full text of one announcement selected on the list or
 *  Dashboard. The announcement object arrives through navigation params
 *  (set by the source screen). If the screen is opened without params
 *  (e.g. deep-link mishap) it degrades gracefully with an EmptyState and
 *  a back action instead of crashing - part of "no major runtime errors".
 * ============================================================================
 */

import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { useTheme } from '../theme/ThemeContext';
import EmptyState from '../components/EmptyState';
import {
  CATEGORY_COLORS,
  DEFAULT_CATEGORY_COLOR,
} from '../theme/colors';
import { formatAnnouncementDate } from '../utils/dateUtils';

/**
 * Announcement details screen.
 * @param {{route: object, navigation: object}} props React Navigation props
 */
export default function AnnouncementDetailsScreen({ route, navigation }) {
  const { colors } = useTheme();

  // The tapped announcement is passed by the list/dashboard screen.
  const announcement = route.params?.announcement;

  /* ---------- Graceful fallback when opened without an announcement ----- */
  if (!announcement) {
    return (
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: colors.background }]}
        edges={['bottom', 'left', 'right']}
      >
        <StatusBar style="light" />
        <EmptyState
          icon="alert-circle-outline"
          title="Announcement unavailable"
          message="This announcement could not be found. Go back and select one from the list."
          actionLabel="Go back"
          onAction={() => navigation.goBack()}
        />
      </SafeAreaView>
    );
  }

  const categoryColor =
    CATEGORY_COLORS[announcement.category] ?? DEFAULT_CATEGORY_COLOR;

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['bottom', 'left', 'right']}
    >
      <StatusBar style="light" />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Category chip + posting date */}
        <View style={styles.metaRow}>
          <View style={styles.chip}>
            <View style={[styles.chipDot, { backgroundColor: categoryColor }]} />
            <Text style={[styles.chipText, { color: categoryColor }]}>
              {announcement.category}
            </Text>
          </View>
          <View style={styles.dateRow}>
            <Ionicons name="time-outline" size={14} color={colors.subtext} />
            <Text style={[styles.date, { color: colors.subtext }]}>
              {formatAnnouncementDate(announcement.postedAt)}
            </Text>
          </View>
        </View>

        {/* Full title */}
        <Text style={[styles.title, { color: colors.text }]}>
          {announcement.title}
        </Text>

        {/* Source line */}
        <Text style={[styles.source, { color: colors.subtext }]}>
          {announcement.source}
        </Text>

        {/* Divider */}
        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        {/* Full body text. The API sends plain text; paragraphs split on
            blank lines give comfortable reading chunks. */}
        {String(announcement.body)
          .split(/\n\s*\n/)
          .map((paragraph, index) => (
            <Text
              key={index}
              style={[styles.bodyParagraph, { color: colors.text }]}
            >
              {paragraph.trim()}
            </Text>
          ))}

        {/* Footer */}
        <View style={[styles.footerCard, { backgroundColor: colors.surface }]}>
          <Ionicons
            name="school-outline"
            size={18}
            color={colors.primary}
          />
          <Text style={[styles.footerText, { color: colors.subtext }]}>
            Published on the ECC Campus Notice Board. For questions, contact
            the Office of Student Affairs.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingVertical: 5,
    paddingHorizontal: 12,
  },
  chipDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  date: {
    fontSize: 13,
    fontWeight: '600',
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    lineHeight: 31,
  },
  source: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 8,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 16,
  },
  bodyParagraph: {
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 12,
  },
  footerCard: {
    borderRadius: 14,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 8,
  },
  footerText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
  },
});
