/**
 * ============================================================================
 *  ECC STUDENT SUCCESS HUB  --  AddEditTaskScreen (create / update form)
 *  Course   : CSYS2101 - Introduction to Mobile Application Development
 *
 *  AUTHORS & CONTRIBUTIONS
 *  ---------------------------------------------------------------
 *  Member 2 - Justin Johnson : Form fields, validation and persistence
 *  Member 4 - Antwon Scott : Selection controls and accessible labels
 *  ---------------------------------------------------------------
 *
 *  WHAT THIS FILE DOES:
 *  One screen serves two modes (decided by navigation params):
 *    - NEW TASK  : empty form, creates a task on save
 *    - EDIT TASK : pre-filled form, updates the existing task
 *
 *  Requirements implemented here:
 *   - TextInput controls for title, course and due date (YYYY-MM-DD).
 *   - Appropriate SELECTION controls: three priority chips
 *     (High / Medium / Low) and quick-date chips (Today / Tomorrow /
 *     Next week) that fill the due date.
 *   - VALIDATION: required fields are enforced and an invalid due date is
 *     rejected (see utils/taskValidation.js + utils/dateUtils.js).
 *   - FEEDBACK: a clear success banner ("Task saved successfully") or an
 *     error banner plus per-field error messages after submission.
 * ============================================================================
 */

import React, { useEffect, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import { useTheme } from '../theme/ThemeContext';
import AppButton from '../components/AppButton';
import FeedbackBanner from '../components/FeedbackBanner';
import { loadTasks, saveTasks } from '../utils/storage';
import { addDays } from '../utils/dateUtils';
import {
  PRIORITY_OPTIONS,
  validateTask,
} from '../utils/taskValidation';

/** Quick-fill options for the due date field. */
const QUICK_DATES = [
  { label: 'Today', value: addDays(0) },
  { label: 'Tomorrow', value: addDays(1) },
  { label: 'Next week', value: addDays(7) },
];

/**
 * Labeled form field: caption, TextInput and inline error message.
 * Kept local to this file because only this form uses it.
 * @param {object} props
 * @param {string} props.label field caption
 * @param {string} props.value controlled text
 * @param {(text: string) => void} props.onChangeText change handler
 * @param {string} [props.placeholder] hint text
 * @param {string} [props.error] validation message shown under the field
 * @param {string} props.accessibilityLabel screen-reader label
 * @param {boolean} [props.multiline] allow multi-line input
 * @param {boolean} [props.autoCapitalizeWords] capitalize each word
 */
function FormField({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  accessibilityLabel,
  multiline = false,
  autoCapitalizeWords = false,
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.field}>
      <Text style={[styles.fieldLabel, { color: colors.text }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.subtext}
        accessibilityLabel={accessibilityLabel}
        multiline={multiline}
        autoCapitalize={autoCapitalizeWords ? 'words' : 'sentences'}
        style={[
          styles.input,
          { backgroundColor: colors.surface, borderColor: colors.border, color: colors.text },
          error ? [styles.inputError, { borderColor: colors.danger }] : null,
        ]}
      />
      {error ? (
        <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text>
      ) : null}
    </View>
  );
}

/**
 * Add / Edit Task screen.
 * @param {{route: object, navigation: object}} props React Navigation props
 */
export default function AddEditTaskScreen({ route, navigation }) {
  const { colors } = useTheme();

  // Editing mode when a task object was passed in route params.
  const existingTask = route.params?.task ?? null;
  const isEditing = Boolean(existingTask);

  /* --------------------------- Form state -------------------------------- */
  const [title, setTitle] = useState(existingTask?.title ?? '');
  const [course, setCourse] = useState(existingTask?.course ?? '');
  const [dueDate, setDueDate] = useState(existingTask?.dueDate ?? '');
  const [priority, setPriority] = useState(existingTask?.priority ?? 'Medium');
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [banner, setBanner] = useState(null);
  const [bannerKey, setBannerKey] = useState(0);

  /**
   * Set a descriptive header title for both modes ("New Task" / "Edit Task")
   * so navigation stays consistent (consistent screen titles requirement).
   */
  useEffect(() => {
    navigation.setOptions({ title: isEditing ? 'Edit Task' : 'New Task' });
  }, [isEditing, navigation]);

  // Safety: never leave the auto-navigation timer running after unmount.
  const goBackTimer = useRef(null);
  useEffect(() => {
    return () => {
      if (goBackTimer.current) clearTimeout(goBackTimer.current);
    };
  }, []);

  /** Show a transient feedback banner. */
  const showBanner = (message, type = 'success') => {
    setBanner({ message, type });
    setBannerKey((k) => k + 1);
  };

  /**
   * Validate the form and persist the task.
   * On success: banner + automatic return to the Task Planner.
   * On failure: error banner + per-field messages (clear feedback).
   */
  const handleSave = async () => {
    const payload = { title, course, dueDate, priority };
    const validation = validateTask(payload);

    if (!validation.valid) {
      setErrors(validation.errors);
      showBanner('Please correct the highlighted fields.', 'error');
      return;
    }

    setErrors({});
    setSaving(true);

    // Load the current list, then insert or update the task.
    const tasks = await loadTasks();
    let updated;
    if (isEditing) {
      updated = tasks.map((t) =>
        t.id === existingTask.id
          ? { ...t, ...payload, title: payload.title.trim(), course: payload.course.trim() }
          : t
      );
    } else {
      updated = [
        ...tasks,
        {
          id: `task-${Date.now()}`,
          ...payload,
          title: payload.title.trim(),
          course: payload.course.trim(),
          completed: false,
          createdAt: new Date().toISOString(),
        },
      ];
    }

    const saved = await saveTasks(updated);
    setSaving(false);

    if (!saved) {
      // Persisting failed (storage issue) - show clear error feedback.
      showBanner('Saving failed. Please check device storage and try again.', 'error');
      return;
    }

    // Success feedback, then return to the planner once the user sees it.
    showBanner(isEditing ? 'Task updated successfully.' : 'Task saved successfully.', 'success');
    goBackTimer.current = setTimeout(() => navigation.goBack(), 900);
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['bottom', 'left', 'right']}
    >
      <StatusBar style="light" />

      {/* Save / error feedback banner */}
      <FeedbackBanner
        key={bannerKey}
        visible={Boolean(banner)}
        message={banner?.message ?? ''}
        type={banner?.type ?? 'info'}
        onDone={() => setBanner(null)}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* ---------- Title ---------- */}
        <FormField
          label="Task title"
          value={title}
          onChangeText={setTitle}
          placeholder="e.g. Complete lab report for Unit 4"
          error={errors.title}
          accessibilityLabel="Task title input"
          autoCapitalizeWords
        />

        {/* ---------- Course / module ---------- */}
        <FormField
          label="Course / module"
          value={course}
          onChangeText={setCourse}
          placeholder="e.g. CSYS2101 Mobile App Development"
          error={errors.course}
          accessibilityLabel="Course or module input"
          autoCapitalizeWords
        />

        {/* ---------- Due date ---------- */}
        <FormField
          label="Due date (YYYY-MM-DD)"
          value={dueDate}
          onChangeText={setDueDate}
          placeholder="2026-11-30"
          error={errors.dueDate}
          accessibilityLabel="Due date input, format year dash month dash day"
        />

        {/* Quick-fill chips: appropriate selection control for dates. */}
        <View style={styles.quickRow}>
          {QUICK_DATES.map((quick) => (
            <Pressable
              key={quick.label}
              onPress={() => setDueDate(quick.value)}
              accessibilityRole="button"
              accessibilityLabel={`Set due date to ${quick.label}, ${quick.value}`}
              style={[
                styles.quickChip,
                {
                  backgroundColor:
                    dueDate === quick.value ? colors.primary : colors.surfaceAlt,
                },
              ]}
            >
              <Text
                style={[
                  styles.quickChipText,
                  { color: dueDate === quick.value ? colors.onPrimary : colors.subtext },
                ]}
              >
                {quick.label}
              </Text>
            </Pressable>
          ))}
        </View>

        {/* ---------- Priority (selection control) ---------- */}
        <View style={styles.field}>
          <Text style={[styles.fieldLabel, { color: colors.text }]}>Priority</Text>
          <View style={styles.priorityRow}>
            {PRIORITY_OPTIONS.map((option) => {
              const selected = priority === option;
              return (
                <Pressable
                  key={option}
                  onPress={() => setPriority(option)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                  accessibilityLabel={`${option} priority`}
                  style={[
                    styles.priorityChip,
                    { backgroundColor: selected ? colors.primary : colors.surfaceAlt },
                  ]}
                >
                  <Ionicons
                    name={selected ? 'checkmark-circle' : 'ellipse-outline'}
                    size={15}
                    color={selected ? colors.onPrimary : colors.subtext}
                  />
                  <Text
                    style={[
                      styles.priorityChipText,
                      { color: selected ? colors.onPrimary : colors.subtext },
                    ]}
                  >
                    {option}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {errors.priority ? (
            <Text style={[styles.errorText, { color: colors.danger }]}>
              {errors.priority}
            </Text>
          ) : null}
        </View>

        {/* ---------- Submit ---------- */}
        <AppButton
          label={isEditing ? 'Save changes' : 'Create task'}
          onPress={handleSave}
          variant="primary"
          icon="save-outline"
          loading={saving}
          accessibilityLabel={
            isEditing ? 'Save changes to this task' : 'Create this task'
          }
          style={styles.submitButton}
        />

        <Text style={[styles.hint, { color: colors.subtext }]}>
          Tasks are stored on this device automatically.
        </Text>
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
  field: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  input: {
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 14,
    minHeight: 52,
    fontSize: 15,
    paddingVertical: 12,
  },
  inputError: {
    borderWidth: 1.5,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 6,
  },
  quickRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  quickChip: {
    borderRadius: 999,
    paddingHorizontal: 14,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickChipText: {
    fontSize: 13,
    fontWeight: '700',
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityChip: {
    flex: 1,
    height: 46,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  priorityChipText: {
    fontSize: 14,
    fontWeight: '700',
  },
  submitButton: {
    marginTop: 8,
  },
  hint: {
    fontSize: 12,
    textAlign: 'center',
    marginTop: 14,
  },
});
