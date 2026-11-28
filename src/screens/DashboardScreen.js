/**
 * ============================================================================
 *  ECC STUDENT SUCCESS HUB  --  DashboardScreen (home hub)
 *  Course   : CSYS2101 - Introduction to Mobile Application Development
 *
 *  AUTHORS & CONTRIBUTIONS
 *  ---------------------------------------------------------------
 *  Member 1 - Damonique Riley : Dashboard layout, greeting and navigation links
 *  Member 3 - Kemario Bailey : Announcements preview integration
 *  ---------------------------------------------------------------
 *
 *  WHAT THIS FILE DOES:
 *  Implements the required Dashboard screen:
 *   - a PERSONALIZED GREETING (time of day + name saved in Settings),
 *   - the NUMBER OF INCOMPLETE TASKS,
 *   - the NEXT THREE (3) tasks (soonest due, not completed),
 *   - the THREE (3) MOST RECENT announcements from the online API,
 *   - working links to the full Tasks and Announcements screens.
 *  Data reloads every time the screen regains focus (useFocusEffect) so
 *  changes made on other screens are always reflected here. Pull-to-refresh
 *  re-fetches announcements straight from the network.
 * ============================================================================
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';

import { useTheme } from '../theme/ThemeContext';
import TaskCard from '../components/TaskCard';
import AnnouncementCard from '../components/AnnouncementCard';
import SectionHeader from '../components/SectionHeader';
import { fetchAnnouncements } from '../data/announcementService';
import { loadTasks, loadUserName } from '../utils/storage';
import { formatAnnouncementDate, getGreeting } from '../utils/dateUtils';

/**
 * Dashboard - personalized home screen.
 * @param {{navigation: object}} props navigation prop from React Navigation
 */
export default function DashboardScreen({ navigation }) {
  const { colors } = useTheme();

  /* ---------------------------- Local state ------------------------------ */
  const [tasks, setTasks] = useState([]);
  const [userName, setUserName] = useState('');
  const [announcements, setAnnouncements] = useState([]);
  const [annLoading, setAnnLoading] = useState(true);
  const [annError, setAnnError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  /* --------------------------- Data loading ------------------------------ */

  /**
   * Load locally persisted data (tasks + user name).
   * Runs on focus so edits on other screens appear immediately.
   */
  const loadLocalData = useCallback(async () => {
    const [savedTasks, savedName] = await Promise.all([
      loadTasks(),
      loadUserName(),
    ]);
    setTasks(savedTasks);
    setUserName(savedName);
  }, []);

  // useFocusEffect refires every time the Dashboard becomes active again.
  useFocusEffect(
    useCallback(() => {
      loadLocalData();
    }, [loadLocalData])
  );

  /**
   * Fetch announcements from the online API (with in-memory cache).
   * @param {{forceRefresh?: boolean}} options bypass cache on pull-refresh
   */
  const loadAnnouncements = useCallback(
    async ({ forceRefresh = false } = {}) => {
      if (forceRefresh) setRefreshing(true);
      setAnnError(null);
      try {
        const data = await fetchAnnouncements({ forceRefresh });
        setAnnouncements(data);
      } catch (error) {
        setAnnError('Could not load announcements. Please check your internet connection.');
      } finally {
        setAnnLoading(false);
        setRefreshing(false);
      }
    },
    []
  );

  // Initial fetch on first mount.
  useEffect(() => {
    loadAnnouncements();
  }, [loadAnnouncements]);

  /* ----------------------- Header settings button ------------------------ */

  // Gear icon in the top-right corner opens the Settings screen.
  useEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable
          onPress={() => navigation.navigate('Settings')}
          accessibilityRole="button"
          accessibilityLabel="Open Settings"
          hitSlop={12}
          style={({ pressed }) => [styles.headerButton, pressed && { opacity: 0.6 }]}
        >
          <Ionicons name="settings-outline" size={22} color="#FFFFFF" />
        </Pressable>
      ),
    });
  }, [navigation]);

  /* --------------------------- Derived data ------------------------------ */

  // Incomplete tasks only, soonest due date first, limited to three.
  const incompleteTasks = tasks.filter((task) => !task.completed);
  const nextTasks = [...incompleteTasks]
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 3);

  // The three most recent announcements (service already sorts newest first).
  const latestAnnouncements = announcements.slice(0, 3);

  const greeting = getGreeting();
  const displayName = userName.trim() ? userName.trim() : 'Student';
  const todayLabel = formatAnnouncementDate(new Date().toISOString());

  /**
   * Pull-to-refresh: reload local data and force a network re-fetch.
   */
  const handleRefresh = useCallback(async () => {
    await Promise.all([loadLocalData(), loadAnnouncements({ forceRefresh: true })]);
  }, [loadLocalData, loadAnnouncements]);

  /* ------------------------------ Render --------------------------------- */

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['bottom', 'left', 'right']}
    >
      <StatusBar style="light" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        {/* ---------- Personalized greeting card ---------- */}
        <View style={[styles.greetingCard, { backgroundColor: colors.surface }]}>
          <Text style={[styles.greeting, { color: colors.text }]}>
            {greeting}, {displayName}!
          </Text>
          <Text style={[styles.dateLabel, { color: colors.subtext }]}>
            {todayLabel} - Let's make today count.
          </Text>
        </View>

        {/* ---------- Incomplete task counter ---------- */}
        <View style={[styles.statCard, { backgroundColor: colors.surface }]}>
          <View style={[styles.statIcon, { backgroundColor: colors.primarySoft }]}>
            <Ionicons name="hourglass-outline" size={24} color={colors.primary} />
          </View>
          <View style={styles.statTextBlock}>
            <Text style={[styles.statNumber, { color: colors.text }]}>
              {incompleteTasks.length}
            </Text>
            <Text style={[styles.statLabel, { color: colors.subtext }]}>
              {incompleteTasks.length === 1
                ? 'incomplete task'
                : 'incomplete tasks'}
            </Text>
          </View>
          {incompleteTasks.length === 0 ? (
            <View style={[styles.allDoneTag, { backgroundColor: colors.successSoft }]}>
              <Ionicons name="checkmark-circle" size={16} color={colors.success} />
              <Text style={[styles.allDoneText, { color: colors.success }]}>
                All caught up
              </Text>
            </View>
          ) : null}
        </View>

        {/* ---------- Next 3 tasks ---------- */}
        <SectionHeader
          title="Next up"
          actionLabel="View all tasks"
          onAction={() => navigation.navigate('TaskPlanner')}
        />

        {nextTasks.length === 0 ? (
          <View style={[styles.inlineEmpty, { backgroundColor: colors.surface }]}>
            <Ionicons name="checkmark-circle-outline" size={20} color={colors.success} />
            <Text style={[styles.inlineEmptyText, { color: colors.subtext }]}>
              No pending tasks. Add one from the Task Planner.
            </Text>
          </View>
        ) : (
          nextTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onPress={(t) =>
                navigation.navigate('AddEditTask', { task: t })
              }
            />
          ))
        )}

        {/* ---------- 3 most recent announcements ---------- */}
        <SectionHeader
          title="Latest announcements"
          actionLabel="View all"
          onAction={() => navigation.navigate('Announcements')}
        />

        {annLoading ? (
          // Loading state while the API call is in flight.
          <View style={[styles.annLoadingRow, { backgroundColor: colors.surface }]}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={[styles.annLoadingText, { color: colors.subtext }]}>
              Loading announcements...
            </Text>
          </View>
        ) : annError ? (
          // Error state with a retry action (failed request feedback).
          <View style={[styles.annLoadingRow, { backgroundColor: colors.surface }]}>
            <Ionicons name="cloud-offline-outline" size={20} color={colors.danger} />
            <Text style={[styles.annErrorText, { color: colors.subtext }]} numberOfLines={2}>
              {annError}
            </Text>
            <Pressable
              onPress={() => loadAnnouncements({ forceRefresh: true })}
              accessibilityRole="button"
              accessibilityLabel="Retry loading announcements"
              hitSlop={8}
            >
              <Text style={[styles.retryText, { color: colors.primary }]}>Retry</Text>
            </Pressable>
          </View>
        ) : (
          latestAnnouncements.map((announcement) => (
            <AnnouncementCard
              key={announcement.id}
              announcement={announcement}
              numberOfLines={2}
              onPress={() =>
                navigation.navigate('AnnouncementDetails', { announcement })
              }
            />
          ))
        )}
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
    gap: 12,
  },
  headerButton: {
    minHeight: 44,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  greetingCard: {
    borderRadius: 18,
    padding: 18,
  },
  greeting: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: 0.2,
  },
  dateLabel: {
    fontSize: 13,
    marginTop: 6,
  },
  statCard: {
    borderRadius: 18,
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  statIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statTextBlock: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  statNumber: {
    fontSize: 34,
    fontWeight: '900',
  },
  statLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  allDoneTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  allDoneText: {
    fontSize: 12,
    fontWeight: '800',
  },
  inlineEmpty: {
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  inlineEmptyText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  annLoadingRow: {
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  annLoadingText: {
    fontSize: 13,
  },
  annErrorText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
  retryText: {
    fontSize: 14,
    fontWeight: '800',
  },
});
