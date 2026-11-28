/**
 * ============================================================================
 *  ECC STUDENT SUCCESS HUB  --  AnnouncementsScreen (list + search)
 *  Course   : CSYS2101 - Introduction to Mobile Application Development
 *
 *  AUTHORS & CONTRIBUTIONS
 *  ---------------------------------------------------------------
 *  Member 3 - Kemario Bailey : Built all five required UI states and search
 *  Member 1 - Damonique Riley : FlatList performance tuning and accessibility
 *  ---------------------------------------------------------------
 *
 *  WHAT THIS FILE DOES:
 *  Displays college announcements retrieved from the real online API
 *  (announcementService). It implements ALL required states:
 *    LOADING  - spinner while the HTTP request is in flight
 *    ERROR    - friendly message + "Try again" when the request fails
 *    EMPTY    - message when the feed is empty or a search has no matches
 *    REFRESH  - pull down to force a fresh network request (RefreshControl)
 *    SEARCH   - live keyword filtering by title, body and category
 *  Selecting an announcement opens the Announcement Details screen.
 *
 *  Implementation note: a single FlatList drives the screen. Its
 *  RefreshControl provides pull-to-refresh in every state, and its
 *  ListEmptyComponent renders the loading / error / empty layouts when
 *  there are no rows to show (contentContainer flexGrow keeps those
 *  states centered and still pullable).
 * ============================================================================
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { useTheme } from '../theme/ThemeContext';
import AnnouncementCard from '../components/AnnouncementCard';
import EmptyState from '../components/EmptyState';
import {
  fetchAnnouncements,
  filterAnnouncements,
} from '../data/announcementService';

/**
 * Announcements list screen.
 * @param {{navigation: object}} props navigation prop from React Navigation
 */
export default function AnnouncementsScreen({ navigation }) {
  const { colors } = useTheme();

  /* ------------------------------ State ---------------------------------- */
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState('');

  /* --------------------------- Data loading ------------------------------ */

  /**
   * Fetch announcements from the online API.
   * @param {{forceRefresh?: boolean}} options bypass the shared cache
   */
  const load = useCallback(async ({ forceRefresh = false } = {}) => {
    if (forceRefresh) setRefreshing(true);
    try {
      const data = await fetchAnnouncements({ forceRefresh });
      setAnnouncements(data);
      setError(null);
    } catch (requestError) {
      setError(
        'We could not reach the announcements service. Check your internet connection and try again.'
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // First load when the screen mounts.
  useEffect(() => {
    load();
  }, [load]);

  /* ---------------------------- Derived list ----------------------------- */

  // Live search: filter the full list on every keystroke (memoized).
  const visibleAnnouncements = useMemo(
    () => filterAnnouncements(announcements, query),
    [announcements, query]
  );

  /* -------------------------- State renderers ---------------------------- */

  /**
   * Rendered inside the FlatList when there is nothing to list.
   * Chooses between LOADING, ERROR, EMPTY FEED and NO SEARCH RESULTS.
   */
  const renderEmptyState = () => {
    if (loading) {
      return (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { color: colors.subtext }]}>
            Loading announcements...
          </Text>
        </View>
      );
    }
    if (error) {
      return (
        <EmptyState
          icon="cloud-offline-outline"
          title="Couldn't load announcements"
          message={error}
          actionLabel="Try again"
          onAction={() => load({ forceRefresh: true })}
        />
      );
    }
    if (announcements.length === 0) {
      return (
        <EmptyState
          icon="megaphone-outline"
          title="No announcements right now"
          message="College updates will appear here as soon as they are published."
          actionLabel="Refresh"
          onAction={() => load({ forceRefresh: true })}
        />
      );
    }
    return (
      <EmptyState
        icon="search-outline"
        title="No matching announcements"
        message={`No results for "${query.trim()}". Try a different keyword.`}
      />
    );
  };

  /* ------------------------------ Render --------------------------------- */

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['bottom', 'left', 'right']}
    >
      <StatusBar style="light" />

      {/* ---------- Search bar ---------- */}
      <View style={styles.searchWrap}>
        <View
          style={[
            styles.searchBox,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Ionicons name="search" size={18} color={colors.subtext} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search announcements..."
            placeholderTextColor={colors.subtext}
            accessibilityLabel="Search announcements"
            returnKeyType="search"
            style={[styles.searchInput, { color: colors.text }]}
          />
          {query.length > 0 ? (
            <Pressable
              onPress={() => setQuery('')}
              accessibilityRole="button"
              accessibilityLabel="Clear search text"
              hitSlop={10}
              style={({ pressed }) => [styles.clearButton, pressed && { opacity: 0.5 }]}
            >
              <Ionicons name="close-circle" size={18} color={colors.subtext} />
            </Pressable>
          ) : null}
        </View>

        {/* Result counter doubles as subtle feedback while searching. */}
        <Text style={[styles.countText, { color: colors.subtext }]}>
          {loading
            ? 'Fetching the latest college updates...'
            : `${visibleAnnouncements.length} of ${announcements.length} announcements`}
        </Text>
      </View>

      {/* ---------- Single list drives all five states ---------- */}
      <FlatList
        data={visibleAnnouncements}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <AnnouncementCard
            announcement={item}
            onPress={() =>
              navigation.navigate('AnnouncementDetails', { announcement: item })
            }
          />
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={styles.listContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => load({ forceRefresh: true })}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  searchWrap: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 6,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 14,
    height: 48,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    paddingVertical: 0,
  },
  clearButton: {
    minHeight: 44,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -12,
  },
  countText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 8,
  },
  listContent: {
    flexGrow: 1, // lets empty states center vertically and stay pullable
    padding: 16,
    paddingBottom: 40,
  },
  separator: {
    height: 12,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  loadingText: {
    fontSize: 14,
  },
});
