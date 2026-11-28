/**
 * ============================================================================
 *  ECC STUDENT SUCCESS HUB  --  AsyncStorage helpers (data layer)
 *  Course   : CSYS2101 - Introduction to Mobile Application Development
 *
 *  AUTHORS & CONTRIBUTIONS
 *  ---------------------------------------------------------------
 *  Member 2 - Justin Johnson : Task persistence (load/save/seed)
 *  Member 4 - Antwon Scott : Theme, name and notification preferences
 *  ---------------------------------------------------------------
 *
 *  WHAT THIS FILE DOES:
 *  Every read/write of persistent data goes through this module, fulfilling
 *  the requirement "Store tasks and theme preference with AsyncStorage".
 *
 *  Keys used on device storage:
 *    @ecc_hub_tasks          - JSON array of task objects
 *    @ecc_hub_theme          - 'light' | 'dark'
 *    @ecc_hub_user_name      - string used in the Dashboard greeting
 *    @ecc_hub_notifications  - 'on' | 'off' notification preference
 *    @ecc_hub_seeded         - 'true' once sample tasks have been inserted
 *
 *  Every helper catches its own errors and reports them via console.warn
 *  so a failed read/write never crashes the app (graceful degradation).
 * ============================================================================
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

/** Central key registry - avoids typos spreading across screens. */
export const STORAGE_KEYS = {
  TASKS: '@ecc_hub_tasks',
  THEME: '@ecc_hub_theme',
  USER_NAME: '@ecc_hub_user_name',
  NOTIFICATIONS: '@ecc_hub_notifications',
  SEEDED: '@ecc_hub_seeded',
};

/**
 * Generic safe read: returns the stored string or null.
 * @param {string} key storage key
 * @returns {Promise<string|null>}
 */
async function safeGetString(key) {
  try {
    return await AsyncStorage.getItem(key);
  } catch (error) {
    console.warn(`[storage] Failed to read "${key}":`, error);
    return null;
  }
}

/**
 * Generic safe write: returns true on success, false on failure so callers
 * can show an error message (useful feedback for failed actions).
 * @param {string} key storage key
 * @param {string} value string to persist
 * @returns {Promise<boolean>}
 */
async function safeSetString(key, value) {
  try {
    await AsyncStorage.setItem(key, value);
    return true;
  } catch (error) {
    console.warn(`[storage] Failed to write "${key}":`, error);
    return false;
  }
}

/* --------------------------------------------------------------------------
 * TASKS
 * ------------------------------------------------------------------------- */

/**
 * Load all tasks from storage.
 * @returns {Promise<Array<object>>} tasks array (empty if none/corrupt)
 */
export async function loadTasks() {
  const raw = await safeGetString(STORAGE_KEYS.TASKS);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed;
  } catch (error) {
    console.warn('[storage] Corrupt tasks JSON - starting with an empty list.');
    return [];
  }
}

/**
 * Persist the full task list.
 * @param {Array<object>} tasks
 * @returns {Promise<boolean>} true when saved successfully
 */
export async function saveTasks(tasks) {
  try {
    return await safeSetString(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
  } catch (error) {
    console.warn('[storage] Could not serialize tasks:', error);
    return false;
  }
}

/* --------------------------------------------------------------------------
 * THEME PREFERENCE
 * ------------------------------------------------------------------------- */

/** @returns {Promise<string|null>} 'light' | 'dark' | null */
export async function loadThemeMode() {
  return safeGetString(STORAGE_KEYS.THEME);
}

/** @param {string} mode 'light' | 'dark' */
export async function saveThemeMode(mode) {
  return safeSetString(STORAGE_KEYS.THEME, mode);
}

/* --------------------------------------------------------------------------
 * USER NAME (Dashboard greeting)
 * ------------------------------------------------------------------------- */

/** @returns {Promise<string>} saved name or empty string */
export async function loadUserName() {
  const value = await safeGetString(STORAGE_KEYS.USER_NAME);
  return value ?? '';
}

/** @param {string} name */
export async function saveUserName(name) {
  return safeSetString(STORAGE_KEYS.USER_NAME, name.trim());
}

/* --------------------------------------------------------------------------
 * NOTIFICATION PREFERENCE
 * ------------------------------------------------------------------------- */

/** @returns {Promise<'on'|'off'|null>} */
export async function loadNotificationsPref() {
  return safeGetString(STORAGE_KEYS.NOTIFICATIONS);
}

/** @param {'on'|'off'} value */
export async function saveNotificationsPref(value) {
  return safeSetString(STORAGE_KEYS.NOTIFICATIONS, value);
}

/* --------------------------------------------------------------------------
 * FIRST-RUN SEED FLAG
 * ------------------------------------------------------------------------- */

/**
 * Check whether the sample task list has already been inserted.
 * @returns {Promise<boolean>}
 */
export async function isSeeded() {
  return (await safeGetString(STORAGE_KEYS.SEEDED)) === 'true';
}

/** Mark the seed as done so it never runs again. */
export async function markSeeded() {
  return safeSetString(STORAGE_KEYS.SEEDED, 'true');
}
