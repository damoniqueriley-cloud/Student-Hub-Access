/**
 * ============================================================================
 *  ECC STUDENT SUCCESS HUB  --  Task form validation
 *  Course   : CSYS2101 - Introduction to Mobile Application Development
 *
 *  AUTHORS & CONTRIBUTIONS
 *  ---------------------------------------------------------------
 *  Member 2 - Justin Johnson : Wrote all validation rules and messages
 *  ---------------------------------------------------------------
 *
 *  WHAT THIS FILE DOES:
 *  Single source of truth for validating the Add/Edit Task form.
 *  Screens call validateTask() before persisting and display the returned
 *  messages directly under each field, satisfying the requirement
 *  "Validate required fields, reject an invalid due date, and display a
 *  clear success or error message after submission."
 * ============================================================================
 */

import { isValidDueDate } from './dateUtils';

/** Priority choices offered in the task form (selection control). */
export const PRIORITY_OPTIONS = ['High', 'Medium', 'Low'];

/**
 * Validate one task form payload.
 * @param {{title: string, course: string, dueDate: string, priority: string}} values
 * @returns {{valid: boolean, errors: {title?: string, course?: string, dueDate?: string, priority?: string}}}
 */
export function validateTask(values) {
  /** @type {Record<string, string>} field -> error message */
  const errors = {};

  // --- Title: required, at least 3 characters -------------------------------
  const title = (values.title ?? '').trim();
  if (!title) {
    errors.title = 'Task title is required.';
  } else if (title.length < 3) {
    errors.title = 'Title must be at least 3 characters long.';
  }

  // --- Course / module: required -------------------------------------------
  const course = (values.course ?? '').trim();
  if (!course) {
    errors.course = 'Course or module is required (e.g. CSYS2101).';
  }

  // --- Due date: required AND must be a real YYYY-MM-DD date ---------------
  const dueDate = (values.dueDate ?? '').trim();
  if (!dueDate) {
    errors.dueDate = 'Due date is required.';
  } else {
    const dateCheck = isValidDueDate(dueDate);
    if (!dateCheck.ok) {
      errors.dueDate = dateCheck.error;
    }
  }

  // --- Priority: must be one of the allowed options ------------------------
  if (!PRIORITY_OPTIONS.includes(values.priority)) {
    errors.priority = 'Choose a priority: High, Medium or Low.';
  }

  return { valid: Object.keys(errors).length === 0, errors };
}
