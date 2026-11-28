/**
 * ============================================================================
 *  ECC STUDENT SUCCESS HUB  --  Color palette definitions
 *  Course   : CSYS2101 - Introduction to Mobile Application Development
 *
 *  AUTHORS & CONTRIBUTIONS
 *  ---------------------------------------------------------------
 *  Member 4 - Antwon Scott : Designed the light/dark palettes and contrast checks
 *  ---------------------------------------------------------------
 *
 *  WHAT THIS FILE DOES:
 *  Central design tokens for the whole application, using the college
 *  "blue and gold" branding:
 *    - BRAND        : fixed brand colors (never change with the theme)
 *    - LIGHT_COLORS : tokens used when dark mode is OFF
 *    - DARK_COLORS  : tokens used when dark mode is ON
 *  Every screen reads colors through ThemeContext instead of hard-coding
 *  hex values, so switching themes updates the entire app at once.
 *
 *  Accessibility note: text/background pairs below were chosen to keep
 *  a contrast ratio above 4.5:1 for normal text (WCAG AA).
 * ============================================================================
 */

/** Fixed brand colors (independent of light/dark mode). */
export const BRAND = {
  navy: '#0B3C7A',      // Royal blue - headers, welcome background, app icon
  navyDeep: '#082B57',  // Darker navy - gradients, shadows, icon details
  gold: '#F2B01E',      // College gold - accents, Get Started button, FAB
  goldDeep: '#D99A0B',  // Pressed gold state
  white: '#FFFFFF',
};

/** Palette applied when dark mode is OFF. */
export const LIGHT_COLORS = {
  background: '#F2F5FB',   // App background
  surface: '#FFFFFF',      // Cards and sheets
  surfaceAlt: '#E9EEF7',   // Secondary surfaces (inactive tabs, input fills)
  text: '#17223B',         // Primary text
  subtext: '#5B677A',      // Secondary/helper text
  border: '#DFE6F1',       // Hairlines and card outlines

  primary: '#0E4A9E',      // Interactive blue (buttons, links, active tab)
  onPrimary: '#FFFFFF',    // Text/icons on primary surfaces
  primarySoft: '#DCE7F8',  // Soft blue fill (chips, selected backgrounds)

  accent: '#E8A317',       // Gold action color
  onAccent: '#082B57',     // Text/icons on gold surfaces (navy on gold)

  danger: '#C62828',       // High priority / destructive
  dangerSoft: '#FBE3E3',
  success: '#1E8E3E',      // Low priority / completed feedback
  successSoft: '#E1F3E7',
  warning: '#B26A00',      // Overdue labels (dark enough for white surfaces)
  warningSoft: '#FFF1DC',
};

/** Palette applied when dark mode is ON. */
export const DARK_COLORS = {
  background: '#0C1420',
  surface: '#16202E',
  surfaceAlt: '#1D2A3B',
  text: '#EDF2F9',
  subtext: '#9FB0C4',
  border: '#28394E',

  primary: '#5C9BEF',      // Brightened blue keeps contrast on dark surfaces
  onPrimary: '#0A1A2E',
  primarySoft: '#1F3A5F',

  accent: '#F0B95A',
  onAccent: '#201400',

  danger: '#F28B82',
  dangerSoft: '#3A2226',
  success: '#7BC98F',
  successSoft: '#1F3527',
  warning: '#FFC26B',
  warningSoft: '#3A2E1B',
};

/**
 * Colors used by announcement category chips. The hex values are mid-tones
 * that stay readable on both light and dark surfaces; chip backgrounds use
 * the same color with low alpha (e.g. `${color}22`).
 */
export const CATEGORY_COLORS = {
  Academics: '#3E7BFA',
  Administration: '#E8A317',
  Events: '#8E5BE8',
  'Student Life': '#22A55E',
  Finance: '#00A6A6',
  Sports: '#E05260',
};

/** Default category color when a category has no dedicated color. */
export const DEFAULT_CATEGORY_COLOR = '#5B677A';
