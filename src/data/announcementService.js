/**
 * ============================================================================
 *  ECC STUDENT SUCCESS HUB  --  Announcements service (real online API)
 *  Course   : CSYS2101 - Introduction to Mobile Application Development
 *
 *  AUTHORS & CONTRIBUTIONS
 *  ---------------------------------------------------------------
 *  Member 3 - Kemario Bailey : API integration, error handling and caching
 *  Member 1 - Damonique Riley : Data mapping review
 *  ---------------------------------------------------------------
 *
 *  WHAT THIS FILE DOES:
 *  Retrieves college announcements from a REAL online REST API over HTTPS
 *  (requirement: "Retrieve at least TEN (10)" announcements). The app ships
 *  with two interchangeable sources:
 *
 *   1) DEFAULT (works out of the box): dummyjson.com/posts - a public JSON
 *      REST API that returns 15 English posts which the app presents through
 *      its announcement card layout (categories, dates, detail screen).
 *
 *   2) SELF-HOSTED (recommended for your final demo): the team uploads the
 *      included `announcements-api.json` (12 genuine ECC announcements) to
 *      the group's GitHub repository and pastes its raw URL below. The same
 *      networking code then serves true college content. See README.md,
 *      section "Hosting your own announcements API".
 *
 *  The service also provides:
 *    - a request timeout (AbortController) and HTTP error checks
 *    - a 5-minute in-memory cache so the Dashboard and Announcements screen
 *      share one request (forceRefresh bypasses it - pull-to-refresh)
 *    - client-side search filtering (filterAnnouncements)
 *    - deterministic category/date mapping so the list is stable
 * ============================================================================
 */

/* ------------------------- API CONFIGURATION ------------------------------
 * To use genuine ECC announcements during your presentation:
 *   1. Push `announcements-api.json` in this project to your GitHub repo.
 *   2. Copy its "Raw" URL, e.g.
 *      https://raw.githubusercontent.com/<user>/<repo>/main/announcements-api.json
 *   3. Paste it into SELF_HOSTED_URL and set USE_SELF_HOSTED_URL to true.
 * ------------------------------------------------------------------------- */
const USE_SELF_HOSTED_URL = false;
const SELF_HOSTED_URL = '';

/** Default real API endpoint (public REST service, returns 15 posts). */
const DEFAULT_API_URL = 'https://dummyjson.com/posts?limit=15&skip=0';

/** Abort requests that take longer than 12 seconds (poor connection). */
const REQUEST_TIMEOUT_MS = 12000;

/** In-memory cache shared by Dashboard and Announcements screens. */
let cache = { data: null, timestamp: 0 };
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

/**
 * Categories the UI cycles through when the API has no category field.
 * Kept in sync with CATEGORY_COLORS in src/theme/colors.js.
 */
const CATEGORY_CYCLE = [
  'Academics',
  'Administration',
  'Events',
  'Student Life',
  'Finance',
  'Sports',
];

/** Fall-back categories assigned pseudo-randomly (deterministic per id). */
function categoryForId(numericId) {
  return CATEGORY_CYCLE[Math.abs(numericId) % CATEGORY_CYCLE.length];
}

/**
 * Derive a deterministic "posted at" timestamp from the post id so that
 * announcement ordering ("3 most recent" on the Dashboard) is stable across
 * restarts even though the public API does not include publish dates.
 * Dates fall inside Semester I 2026 (Sep 7 - Nov 30).
 * @param {number} numericId
 * @returns {string} ISO timestamp
 */
function derivePostedAt(numericId) {
  const semesterStart = new Date('2026-09-07T09:00:00');
  const dayOffset = Math.abs(numericId * 3) % 84; // 0..83 days
  const hourOffset = Math.abs(numericId) % 7;     // spread during the day
  const posted = new Date(
    semesterStart.getTime() +
      dayOffset * 24 * 60 * 60 * 1000 +
      hourOffset * 60 * 60 * 1000
  );
  return posted.toISOString();
}

/**
 * Convert one dummyjson.com post into the app's Announcement shape.
 * @param {{id:number,title:string,body:string}} post raw API post
 * @returns {{id:string,title:string,body:string,category:string,postedAt:string,source:string}}
 */
function mapPostToAnnouncement(post) {
  const numericId = Number(post.id) || 0;
  return {
    id: String(post.id),
    title: post.title,
    body: post.body,
    category: categoryForId(numericId),
    postedAt: derivePostedAt(numericId),
    source: 'ECC Campus Notice Board',
  };
}

/**
 * Basic shape check for self-hosted announcement JSON entries.
 * @param {object} item
 * @returns {boolean}
 */
function isValidAnnouncement(item) {
  return Boolean(item && item.title && item.body);
}

/**
 * Fetch announcements from the configured real API.
 * @param {{forceRefresh?: boolean}} [options] bypass the in-memory cache
 * @returns {Promise<Array<object>>} announcements sorted newest first
 * @throws {Error} network failures / non-200 responses (drives the error UI)
 */
export async function fetchAnnouncements({ forceRefresh = false } = {}) {
  const now = Date.now();

  // Serve the short-lived cache when valid (fewer requests, snappier UI).
  if (!forceRefresh && cache.data && now - cache.timestamp < CACHE_TTL_MS) {
    return cache.data;
  }

  const url = USE_SELF_HOSTED_URL && SELF_HOSTED_URL
    ? SELF_HOSTED_URL
    : DEFAULT_API_URL;

  // Manual timeout: AbortController works in Hermes; AbortSignal.timeout may not.
  const controller = new AbortController();
  const timeoutId = setTimeout(
    () => controller.abort(new Error('Request timed out')),
    REQUEST_TIMEOUT_MS
  );

  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`API responded with status ${response.status}`);
    }

    const json = await response.json();
    let announcements;

    if (Array.isArray(json)) {
      // Self-hosted announcements-api.json: already announcement objects.
      announcements = json
        .filter(isValidAnnouncement)
        .map((item, index) => ({
          id: String(item.id ?? index),
          title: String(item.title),
          body: String(item.body),
          category: item.category ?? categoryForId(index + 1),
          postedAt: item.postedAt ?? derivePostedAt(index + 1),
          source: item.source ?? 'ECC Campus Notice Board',
        }));
    } else if (json && Array.isArray(json.posts)) {
      // dummyjson.com shape: { posts: [...] }
      announcements = json.posts.map(mapPostToAnnouncement);
    } else {
      throw new Error('Unexpected API response shape');
    }

    if (announcements.length === 0) {
      throw new Error('API returned no announcements');
    }

    // Newest first (the Dashboard shows the top three).
    announcements.sort(
      (a, b) => new Date(b.postedAt) - new Date(a.postedAt)
    );

    cache = { data: announcements, timestamp: now };
    return announcements;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Client-side search used by the Announcements screen.
 * Case-insensitive match on title, body and category.
 * @param {Array<object>} announcements full list
 * @param {string} query user's search text
 * @returns {Array<object>} filtered list
 */
export function filterAnnouncements(announcements, query) {
  const q = (query ?? '').trim().toLowerCase();
  if (!q) return announcements;
  return announcements.filter(
    (item) =>
      item.title.toLowerCase().includes(q) ||
      item.body.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
  );
}
