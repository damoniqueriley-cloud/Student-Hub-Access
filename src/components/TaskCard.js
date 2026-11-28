/**
 * ============================================================================
 *  ECC STUDENT SUCCESS HUB  --  TaskCard (one task row)
 *  Course   : CSYS2101 - Introduction to Mobile Application Development
 *
 *  AUTHORS & CONTRIBUTIONS
 *  ---------------------------------------------------------------
 *  Member 2 - Justin Johnson : Task card UI and completion animation
 *  Member 4 - Antwon Scott : Accessibility labels and dark-mode styling
 *  ---------------------------------------------------------------
 *
 *  WHAT THIS FILE DOES:
 *  Displays a single academic task: completion checkbox, title,
 *  course/module, due date (with Overdue tag when late) and priority chip.
 *
 *  Interactions (all with accessibility labels):
 *   - Tap the checkbox  -> toggles completion. An Animated bounce of the
 *     check circle is one of the app's required MICRO-INTERACTIONS.
 *   - Tap the card body -> opens the Add/Edit Task screen for editing.
 *   - Tap the trash icon-> asks the parent screen to delete (with confirm).
 * ============================================================================
 */

import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { useTheme } from '../theme/ThemeContext';
import { formatDueDate, isOverdue } from '../utils/dateUtils';
import PriorityBadge from './PriorityBadge';

/**
 * @param {object} props
 * @param {object} props.task task object (id, title, course, dueDate,
 *                            priority, completed)
 * @param {(task: object) => void} [props.onToggleComplete] checkbox handler
 * @param {(task: object) => void} [props.onPress] open-for-edit handler
 * @param {(task: object) => void} [props.onDelete] delete-request handler
 */
export default function TaskCard({ task, onToggleComplete, onPress, onDelete }) {
  const { colors } = useTheme();

  // Drives the completion bounce micro-interaction.
  const bounce = useRef(new Animated.Value(1)).current;

  /**
   * Every time completion flips, replay a quick 1 -> 1.35 -> 1 spring.
   * useNativeDriver keeps the animation on the UI thread (60 fps).
   */
  useEffect(() => {
    Animated.sequence([
      Animated.timing(bounce, {
        toValue: 1.35,
        duration: 120,
        useNativeDriver: true,
      }),
      Animated.spring(bounce, {
        toValue: 1,
        friction: 3,
        useNativeDriver: true,
      }),
    ]).start();
  }, [task.completed, bounce]);

  const done = task.completed;
  const overdue = !done && isOverdue(task.dueDate);

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: overdue ? colors.danger : colors.border,
        },
        done && { opacity: 0.72 },
      ]}
    >
      {/* Row 1: checkbox + title + delete button (Flexbox). */}
      <View style={styles.topRow}>
        <Pressable
          onPress={() => onToggleComplete && onToggleComplete(task)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: done }}
          accessibilityLabel={
            done
              ? `Mark ${task.title} as not completed`
              : `Mark ${task.title} as completed`
          }
          hitSlop={10}
          style={styles.checkboxHit}
        >
          <Animated.View
            style={[
              styles.checkbox,
              {
                borderColor: done ? colors.primary : colors.border,
                backgroundColor: done ? colors.primary : 'transparent',
                transform: [{ scale: bounce }],
              },
            ]}
          >
            {done ? (
              <Ionicons name="checkmark" size={16} color={colors.onPrimary} />
            ) : null}
          </Animated.View>
        </Pressable>

        {/* Middle: title + course. Press opens the edit screen. */}
        <Pressable
          onPress={() => onPress && onPress(task)}
          accessibilityRole="button"
          accessibilityLabel={`Edit task ${task.title}`}
          style={styles.textBlock}
        >
          <Text
            numberOfLines={2}
            style={[
              styles.title,
              { color: colors.text },
              done && styles.titleDone,
            ]}
          >
            {task.title}
          </Text>
          <Text numberOfLines={1} style={[styles.course, { color: colors.subtext }]}>
            {task.course}
          </Text>
        </Pressable>

        {onDelete ? (
          <Pressable
            onPress={() => onDelete(task)}
            accessibilityRole="button"
            accessibilityLabel={`Delete task ${task.title}`}
            hitSlop={10}
            style={({ pressed }) => [
              styles.deleteButton,
              pressed && { opacity: 0.5 },
            ]}
          >
            <Ionicons name="trash-outline" size={20} color={colors.danger} />
          </Pressable>
        ) : null}
      </View>

      {/* Row 2: due date + priority chip. */}
      <View style={styles.metaRow}>
        <View style={styles.dateBlock}>
          <Ionicons
            name="calendar-outline"
            size={14}
            color={overdue ? colors.danger : colors.subtext}
          />
          <Text
            style={[
              styles.dateText,
              { color: overdue ? colors.danger : colors.subtext },
            ]}
          >
            {formatDueDate(task.dueDate)}
          </Text>
          {overdue ? (
            <View
              style={[styles.overdueTag, { backgroundColor: colors.dangerSoft }]}
            >
              <Text style={[styles.overdueText, { color: colors.danger }]}>
                Overdue
              </Text>
            </View>
          ) : null}
        </View>

        <PriorityBadge priority={task.priority} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 14,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  checkboxHit: {
    paddingTop: 2,
  },
  checkbox: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textBlock: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    lineHeight: 21,
  },
  titleDone: {
    textDecorationLine: 'line-through',
  },
  course: {
    fontSize: 13,
    marginTop: 3,
  },
  deleteButton: {
    minHeight: 44,
    minWidth: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    marginLeft: 38, // aligns under the title, past the checkbox
  },
  dateBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dateText: {
    fontSize: 13,
    fontWeight: '600',
  },
  overdueTag: {
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginLeft: 2,
  },
  overdueText: {
    fontSize: 11,
    fontWeight: '800',
  },
});
