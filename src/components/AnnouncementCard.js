/**
 * ============================================================================
 *  ECC STUDENT SUCCESS HUB  --  AnnouncementCard (list item)
 *  Course   : CSYS2101 - Introduction to Mobile Application Development
 *
 *  AUTHORS & CONTRIBUTIONS
 *  ---------------------------------------------------------------
 *  Member 3 - Kemario Bailey : Announcement list item and category chips
 *  ---------------------------------------------------------------
 *
 *  WHAT THIS FILE DOES:
 *  Renders one announcement as a pressable card: category chip (colored
 *  dot + label), title (2 lines), body excerpt (2-3 lines), posting date
 *  and a chevron. Tapping opens the Announcement Details screen.
 * ============================================================================
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../theme/ThemeContext';
import Card from './Card';
import {
  CATEGORY_COLORS,
  DEFAULT_CATEGORY_COLOR,
} from '../theme/colors';
import { formatAnnouncementDate } from '../utils/dateUtils';

/**
 * @param {object} props
 * @param {object} props.announcement announcement object
 * @param {() => void} [props.onPress] open details handler
 * @param {number} [props.numberOfLines] body excerpt lines (default 2)
 */
export default function AnnouncementCard({
  announcement,
  onPress,
  numberOfLines = 2,
}) {
  const { colors } = useTheme();

  const categoryColor =
    CATEGORY_COLORS[announcement.category] ?? DEFAULT_CATEGORY_COLOR;

  return (
    <Card
      onPress={onPress}
      accessibilityLabel={`${announcement.category} announcement: ${announcement.title}. Posted ${formatAnnouncementDate(
        announcement.postedAt
      )}. Tap to read more.`}
      style={styles.card}
    >
      {/* Category chip + date row. */}
      <View style={styles.metaRow}>
        <View style={styles.chip}>
          <View
            style={[styles.chipDot, { backgroundColor: categoryColor }]}
          />
          <Text style={[styles.chipText, { color: categoryColor }]}>
            {announcement.category}
          </Text>
        </View>
        <Text style={[styles.date, { color: colors.subtext }]}>
          {formatAnnouncementDate(announcement.postedAt)}
        </Text>
      </View>

      <Text style={[styles.title, { color: colors.text }]} numberOfLines={2}>
        {announcement.title}
      </Text>
      <Text
        style={[styles.body, { color: colors.subtext }]}
        numberOfLines={numberOfLines}
      >
        {announcement.body}
      </Text>

      <View style={styles.footerRow}>
        <Text style={[styles.source, { color: colors.subtext }]}>
          {announcement.source}
        </Text>
        <View style={styles.footerRight}>
          <Text style={[styles.readMore, { color: colors.primary }]}>
            Read more
          </Text>
          <Ionicons
            name="chevron-forward"
            size={14}
            color={colors.primary}
          />
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: 14,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingVertical: 4,
    paddingHorizontal: 10,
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
  date: {
    fontSize: 12,
    fontWeight: '600',
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    lineHeight: 21,
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 6,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  source: {
    fontSize: 12,
  },
  footerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  readMore: {
    fontSize: 13,
    fontWeight: '700',
    marginRight: 2,
  },
});
