/**
 * ============================================================================
 *  ECC STUDENT SUCCESS HUB  --  First-launch sample tasks (seed data)
 *  Course   : CSYS2101 - Introduction to Mobile Application Development
 *
 *  AUTHORS & CONTRIBUTIONS
 *  ---------------------------------------------------------------
 *  Member 2 - Justin Johnson : Authored sample tasks and seeding rules
 *  ---------------------------------------------------------------
 *
 *  WHAT THIS FILE DOES:
 *  Provides FOUR (4) realistic sample tasks that are inserted into
 *  AsyncStorage on the very first launch only (guarded by the
 *  @ecc_hub_seeded flag in storage.js). This makes the Dashboard show
 *  meaningful numbers (incomplete count, next tasks) during marking.
 *
 *  All sample tasks can be deleted normally inside the app, and they are
 *  clearly labelled as coursework demo data below.
 * ============================================================================
 */

/** Task object shape used everywhere in the app:
 *  { id, title, course, dueDate (YYYY-MM-DD), priority, completed, createdAt }
 */

export const SEED_TASKS = [
  {
    id: 'seed-task-1',
    title: 'Finish Success Hub wireframes',
    course: 'CSYS2101 Mobile App Development',
    dueDate: '2026-11-27',
    priority: 'High',
    completed: false,
    createdAt: '2026-11-18T09:00:00.000Z',
  },
  {
    id: 'seed-task-2',
    title: 'Submit database normalization worksheet',
    course: 'CSYS2201 Database Systems',
    dueDate: '2026-11-25',
    priority: 'Medium',
    completed: true,
    createdAt: '2026-11-17T14:30:00.000Z',
  },
  {
    id: 'seed-task-3',
    title: 'Prepare Systems Analysis group presentation',
    course: 'CSYS2301 Systems Analysis & Design',
    dueDate: '2026-12-02',
    priority: 'Medium',
    completed: false,
    createdAt: '2026-11-19T11:15:00.000Z',
  },
  {
    id: 'seed-task-4',
    title: 'Register for Semester II courses',
    course: 'Administration',
    dueDate: '2026-12-08',
    priority: 'Low',
    completed: false,
    createdAt: '2026-11-19T16:45:00.000Z',
  },
];

/**
 * Insert the sample tasks exactly once (first launch).
 * The Dashboard imports this so app bootstrap stays in one place.
 * @returns {Promise<void>}
 */
export async function ensureSeededTasks() {
  const { loadTasks, saveTasks, isSeeded, markSeeded } = await import(
    '../utils/storage'
  );

  const alreadySeeded = await isSeeded();
  if (alreadySeeded) return;

  const existing = await loadTasks();
  if (existing.length === 0) {
    await saveTasks(SEED_TASKS);
  }
  await markSeeded();
}
