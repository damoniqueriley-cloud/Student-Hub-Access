/**
 * ============================================================================
 *  ECC STUDENT SUCCESS HUB  --  Date & greeting utilities
 *  Course   : CSYS2101 - Introduction to Mobile Application Development
 *
 *  AUTHORS & CONTRIBUTIONS
 *  ---------------------------------------------------------------
 *  Member 2 - Justin Johnson : Task due-date validation logic
 *  Member 1 - Damonique Riley : Dashboard greeting helpers
 *  ---------------------------------------------------------------
 *
 *  WHAT THIS FILE DOES:
 *  Pure (side-effect free) date helpers shared by screens:
 *    - getGreeting()           : time-of-day greeting for the Dashboard
 *    - isValidDueDate()        : strict YYYY-MM-DD validation for the task form
 *    - formatDueDate()         : human-readable task due date
 *    - formatAnnouncementDate(): human-readable announcement date
 *    - isOverdue()             : highlights late tasks
 *    - addDays()               : quick-date chips on the Add/Edit screen
 * ============================================================================
 */

/** Short month names used for deterministic, locale-independent output. */
const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

/** Short day names for formatted dates. */
const DAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * Time-of-day greeting used on the Dashboard ("Good morning, Jane!").
 * @param {Date} [now] injectable Date for testability
 * @returns {string}
 */
export function getGreeting(now = new Date()) {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/**
 * Validate a due date string typed by the user.
 * Accepts ONLY the format YYYY-MM-DD AND a real calendar date
 * (rejects e.g. 2026-02-31). Used by the Add/Edit Task screen to satisfy
 * the requirement "reject an invalid due date".
 *
 * @param {string} value user input
 * @returns {{ok: boolean, error: string|null}} validation result
 */
export function isValidDueDate(value) {
  const trimmed = (value ?? '').trim();

  // 1) Shape check: exactly YYYY-MM-DD.
  if (!/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    return { ok: false, error: 'Use the format YYYY-MM-DD (e.g. 2026-11-30).' };
  }

  // 2) Reality check: build a Date and confirm the parts round-trip.
  const [year, month, day] = trimmed.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  const roundTripOk =
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day;

  if (!roundTripOk) {
    return { ok: false, error: `${trimmed} is not a real calendar date.` };
  }

  return { ok: true, error: null };
}

/**
 * Parse a validated YYYY-MM-DD string into a Date (local midnight).
 * @param {string} isoDate
 * @returns {Date|null} null when the string cannot be parsed
 */
export function parseTaskDate(isoDate) {
  const { ok } = isValidDueDate(isoDate);
  if (!ok) return null;
  const [y, m, d] = isoDate.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/**
 * Format a YYYY-MM-DD task date as e.g. "Fri, 27 Nov 2026".
 * @param {string} isoDate
 * @returns {string} formatted string or the raw value when invalid
 */
export function formatDueDate(isoDate) {
  const date = parseTaskDate(isoDate);
  if (!date) return isoDate ?? '';
  return `${DAYS_SHORT[date.getDay()]}, ${date.getDate()} ${
    MONTHS_SHORT[date.getMonth()]
  } ${date.getFullYear()}`;
}

/**
 * Format an ISO timestamp (announcements) as e.g. "27 Nov 2026".
 * @param {string} isoTimestamp
 * @returns {string}
 */
export function formatAnnouncementDate(isoTimestamp) {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return '';
  return `${date.getDate()} ${MONTHS_SHORT[date.getMonth()]} ${date.getFullYear()}`;
}

/**
 * True when a task's due date is before today (used for the overdue style).
 * @param {string} isoDate task due date
 * @returns {boolean}
 */
export function isOverdue(isoDate) {
  const date = parseTaskDate(isoDate);
  if (!date) return false;
  const today = new Date();
  const startOfToday = new Date(
    today.getFullYear(), today.getMonth(), today.getDate()
  );
  return date.getTime() < startOfToday.getTime();
}

/**
 * Return a YYYY-MM-DD string for N days from today.
 * Powers the "Today / Tomorrow / Next week" quick chips.
 * @param {number} days offset (can be negative)
 * @returns {string} YYYY-MM-DD
 */
export function addDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${mm}-${dd}`;
}
