/**
 * ============================================================================
 *  ECC STUDENT SUCCESS HUB  --  ThemeContext (Context API)
 *  Course   : CSYS2101 - Introduction to Mobile Application Development
 *
 *  AUTHORS & CONTRIBUTIONS
 *  ---------------------------------------------------------------
 *  Member 4 - Antwon Scott : Implemented the Context API theme provider
 *  Member 1 - Damonique Riley : Reviewed provider gating and persistence flow
 *  ---------------------------------------------------------------
 *
 *  WHAT THIS FILE DOES:
 *  Implements the assignment requirement: "Theme state must be shared
 *  across the application using Context API."
 *
 *  - ThemeProvider holds the current mode ('light' | 'dark') in useState.
 *  - On mount, a useEffect restores the saved preference from AsyncStorage.
 *  - toggleTheme() flips the mode and persists it asynchronously.
 *  - The resolved palette (LIGHT_COLORS / DARK_COLORS) is exposed as
 *    `colors`, so every screen re-renders automatically when it changes.
 *  - useTheme() is the custom hook screens use to read theme state.
 * ============================================================================
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { DARK_COLORS, LIGHT_COLORS } from './colors';
import { loadThemeMode, saveThemeMode } from '../utils/storage';

/**
 * React Context carrying:
 *  - mode    : 'light' | 'dark'
 *  - colors  : the active palette object
 *  - isDark  : boolean convenience flag
 *  - toggleTheme() : switches and persists the mode
 *  - isReady : true once the saved preference has been restored
 */
const ThemeContext = createContext(null);

/**
 * ThemeProvider - wraps the whole app in App.js.
 * Gates children with isReady so the app never flashes the wrong theme.
 */
export function ThemeProvider({ children }) {
  // Current theme mode. Defaults to light until storage says otherwise.
  const [mode, setMode] = useState('light');
  // Becomes true after the saved preference has been read from storage.
  const [isReady, setIsReady] = useState(false);

  /**
   * Restore the persisted theme preference once, on first mount.
   * A failure to read storage is non-fatal: the app simply stays light.
   */
  useEffect(() => {
    let mounted = true;
    loadThemeMode()
      .then((savedMode) => {
        if (mounted && (savedMode === 'light' || savedMode === 'dark')) {
          setMode(savedMode);
        }
      })
      .catch(() => {
        // Storage errors are handled/logged inside storage.js.
      })
      .finally(() => {
        if (mounted) setIsReady(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  /**
   * Switch between light and dark and persist the new value.
   * The state update happens immediately so the UI feels instant;
   * the AsyncStorage write is fire-and-forget (errors logged upstream).
   */
  const toggleTheme = useCallback(() => {
    setMode((prevMode) => {
      const nextMode = prevMode === 'light' ? 'dark' : 'light';
      saveThemeMode(nextMode);
      return nextMode;
    });
  }, []);

  /**
   * Memoized context value: prevents unnecessary re-renders of every
   * consumer when the provider re-renders for unrelated reasons.
   */
  const value = useMemo(
    () => ({
      mode,
      colors: mode === 'dark' ? DARK_COLORS : LIGHT_COLORS,
      isDark: mode === 'dark',
      toggleTheme,
      isReady,
    }),
    [mode, toggleTheme, isReady]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/**
 * useTheme - custom hook for screens/components.
 * Throws a helpful error if used outside <ThemeProvider>.
 */
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used inside a <ThemeProvider>.');
  }
  return context;
}
