/**
 * ============================================================================
 *  ECC STUDENT SUCCESS HUB  --  TaskPlannerScreen (list, filter, delete)
 *  Course   : CSYS2101 - Introduction to Mobile Application Development
 *
 *  AUTHORS & CONTRIBUTIONS
 *  ---------------------------------------------------------------
 *  Member 2 - Justin Johnson : Task CRUD flow, filtering and delete confirmation
 *  Member 1 - Damonique Riley : FAB design and press micro-interaction
 *  ---------------------------------------------------------------
 *
 *  WHAT THIS FILE DOES:
 *  Implements the required Task Planner screen. Users can:
 *    CREATE  - gold floating action button (+) opens the Add Task screen
 *    VIEW    - all tasks listed with course, due date and priority
 *    EDIT    - tapping a task opens the Add/Edit screen pre-filled
 *    COMPLETE- tapping the checkbox flips completion (with bounce animation)
 *    DELETE  - trash icon asks for confirmation, then removes the task
 *    FILTER  - All / Active / Completed tabs with live counts
 *  Every change is persisted to AsyncStorage immediately, and a feedback
 *  banner confirms completed / reopened / deleted actions. Data reloads on
 *  focus so adds/edits from other screens always appear here.
 * ============================================================================
 */

import React, { useCallback, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  FlatList,
  Pressable,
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
import FilterTabs from '../components/FilterTabs';
import EmptyState from '../components/EmptyState';
import FeedbackBanner from '../components/FeedbackBanner';
import { loadTasks, saveTasks } from '../utils/storage';

/** Filter tab definitions (key matches the filter switch below). */
const FILTER_TABS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Completed' },
];

/**
 * Task Planner screen.
 * @param {{navigation: object}} props navigation prop from React Navigation
 */
export default function TaskPlannerScreen({ navigation }) {
  const { colors, isDark } = useTheme();

  /* ------------------------------ State ---------------------------------- */
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');
  const [banner, setBanner] = useState(null); // {message, type}
  const [bannerKey, setBannerKey] = useState(0);

  // Animated scale for the floating action button micro-interaction.
  const fabScale = useRef(new Animated.Value(1)).current;

  /* --------------------------- Data loading ------------------------------ */

  // Reload tasks every time the screen gains focus (after add/edit screens).
  useFocusEffect(
    useCallback(() => {
      loadTasks().then(setTasks);
    }, [])
  );

  /** Show a transient feedback banner (re-keyed so repeats re-animate). */
  const showBanner = useCallback((message, type = 'success') => {
    setBanner({ message, type });
    setBannerKey((k) => k + 1);
  }, []);

  /**
   * Toggle a task's completion status and persist immediately.
   * @param {object} task the task that was tapped
   */
  const handleToggleComplete = useCallback(
    async (task) => {
      const updated = tasks.map((t) =>
        t.id === task.id ? { ...t, completed: !t.completed } : t
      );
      setTasks(updated);
      const saved = await saveTasks(updated);
      if (!saved) {
        showBanner('Could not save the task. Please try again.', 'error');
        return;
      }
      showBanner(
        task.completed
          ? 'Task marked as active again.'
          : 'Task completed. Nice work!',
        'success'
      );
    },
    [tasks, showBanner]
  );

  /**
   * Ask for confirmation before deleting (destructive action feedback),
   * then remove the task and persist.
   * @param {object} task the task to delete
   */
  const confirmDelete = useCallback(
    (task) => {
      Alert.alert(
        'Delete task?',
        `"${task.title}" will be permanently removed.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Delete',
            style: 'destructive',
            onPress: async () => {
              const updated = tasks.filter((t) => t.id !== task.id);
              setTasks(updated);
              const saved = await saveTasks(updated);
              showBanner(
                saved
                  ? 'Task deleted.'
                  : 'Could not delete the task. Please try again.',
                saved ? 'info' : 'error'
              );
            },
          },
        ],
        { cancelable: true }
      );
    },
    [tasks, showBanner]
  );

  /* ---------------------------- Derived data ----------------------------- */

  const counts = {
    all: tasks.length,
    active: tasks.filter((t) => !t.completed).length,
    completed: tasks.filter((t) => t.completed).length,
  };

  // Apply the selected filter to the visible list.
  const visibleTasks = tasks.filter((task) => {
    if (filter === 'active') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true; // 'all'
  });

  /* ------------------------------ Render --------------------------------- */

  /** Empty-state copy depends on which filter is selected. */
  const renderEmpty = () => {
    if (filter === 'all') {
      return (
        <EmptyState
          icon="clipboard-outline"
          title="No tasks yet"
          message="Tap the + button to add your first academic task."
        />
      );
    }
    if (filter === 'active') {
      return (
        <EmptyState
          icon="checkmark-done-outline"
          title="No active tasks"
          message="Everything is completed. Great job staying on top of your work!"
        />
      );
    }
    return (
      <EmptyState
        icon="trophy-outline"
        title="No completed tasks yet"
        message="Completed tasks will be collected here so you can track your wins."
      />
    );
  };

  /** FAB press handlers - shrink in, spring back out. */
  const handleFabPressIn = () => {
    fabScale.setValue(0.9);
  };
  const handleFabPressOut = () => {
    fabScale.setValue(1);
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['bottom', 'left', 'right']}
    >
      <StatusBar style="light" />

      {/* Success / error / info feedback for completed & deleted tasks */}
      <FeedbackBanner
        key={bannerKey}
        visible={Boolean(banner)}
        message={banner?.message ?? ''}
        type={banner?.type ?? 'info'}
        onDone={() => setBanner(null)}
      />

      {/* ---------- Filter tabs: All / Active / Completed ---------- */}
      <View style={styles.filterWrap}>
        <FilterTabs
          tabs={FILTER_TABS}
          activeKey={filter}
          onChange={setFilter}
          counts={counts}
        />
      </View>

      {/* ---------- Task list ---------- */}
      <FlatList
        data={visibleTasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TaskCard
            task={item}
            onToggleComplete={handleToggleComplete}
            onPress={(t) => navigation.navigate('AddEditTask', { task: t })}
            onDelete={confirmDelete}
          />
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.listContent}
      />

      {/* ---------- Floating action button: create a task ---------- */}
      <Animated.View
        style={[
          styles.fabWrapper,
          { transform: [{ scale: fabScale }] },
        ]}
      >
        <Pressable
          onPress={() => navigation.navigate('AddEditTask', {})}
          onPressIn={handleFabPressIn}
          onPressOut={handleFabPressOut}
          accessibilityRole="button"
          accessibilityLabel="Add new task"
          style={[styles.fab, { backgroundColor: colors.accent }]}
        >
          <Ionicons name="add" size={30} color={colors.onAccent} />
        </Pressable>
      </Animated.View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  filterWrap: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 4,
  },
  listContent: {
    flexGrow: 1,
    padding: 16,
    paddingBottom: 100, // keep list clear of the FAB
  },
  separator: {
    height: 12,
  },
  fabWrapper: {
    position: 'absolute',
    right: 20,
    bottom: 24,
  },
  fab: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
