/**
 * ============================================================================
 *  ECC STUDENT SUCCESS HUB  --  App.js (root component & navigation)
 *  Course   : CSYS2101 - Introduction to Mobile Application Development
 *
 *  AUTHORS & CONTRIBUTIONS
 *  ---------------------------------------------------------------
 *  Member 1 - Damonique Riley : Navigation architecture and screen registration
 *  Member 4 - Antwon Scott : Theme-aware navigation container wiring
 *  ---------------------------------------------------------------
 *
 *  WHAT THIS FILE DOES:
 *  Root of the application. It:
 *   - wraps everything in ThemeProvider (Context API theme state),
 *   - waits for the saved theme + first-run sample tasks to be restored,
 *   - builds a React Navigation native stack with all screens and
 *     consistent titles (back navigation is provided by the stack),
 *   - mirrors the app theme into the NavigationContainer so backgrounds,
 *     cards and header content follow dark mode everywhere.
 *
 *  Screen map:
 *    Welcome -> Dashboard -> Announcements -> AnnouncementDetails
 *                          -> Task Planner -> Add/Edit Task
 *                          -> Settings
 * ============================================================================
 */

import React, { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import {
  DefaultTheme,
  NavigationContainer,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import { BRAND } from './src/theme/colors';
import { ensureSeededTasks } from './src/data/seedTasks';

import WelcomeScreen from './src/screens/WelcomeScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import AnnouncementsScreen from './src/screens/AnnouncementsScreen';
import AnnouncementDetailsScreen from './src/screens/AnnouncementDetailsScreen';
import TaskPlannerScreen from './src/screens/TaskPlannerScreen';
import AddEditTaskScreen from './src/screens/AddEditTaskScreen';
import SettingsScreen from './src/screens/SettingsScreen';

// Native stack navigator (fast, native transitions, automatic back button).
const Stack = createNativeStackNavigator();

/**
 * Inner component: renders navigation once boot tasks are complete.
 * (It must live INSIDE <ThemeProvider> to access theme context.)
 */
function RootNavigator() {
  const { colors, isDark, isReady } = useTheme();

  // First-run seeding of sample tasks happens before the first render so
  // the Dashboard immediately shows meaningful data during marking.
  const [seeded, setSeeded] = useState(false);
  useEffect(() => {
    ensureSeededTasks()
      .catch(() => {
        // Seeding is best-effort; the Task Planner works fine without it.
      })
      .finally(() => setSeeded(true));
  }, []);

  /**
   * Map our theme palette onto React Navigation's theme so list
   * backgrounds, cards and header content colors follow dark mode.
   */
  const navigationTheme = useMemo(
    () => ({
      ...DefaultTheme,
      dark: isDark,
      colors: {
        ...DefaultTheme.colors,
        primary: colors.primary,
        background: colors.background,
        card: colors.surface,
        text: colors.text,
        border: colors.border,
        notification: colors.accent,
      },
    }),
    [colors, isDark]
  );

  // While preferences are restored show a brand-colored blank screen
  // (visually continuous with the native splash screen).
  if (!isReady || !seeded) {
    return <View style={{ flex: 1, backgroundColor: BRAND.navy }} />;
  }

  return (
    <NavigationContainer theme={navigationTheme}>
      <Stack.Navigator
        initialRouteName="Welcome"
        screenOptions={{
          // Consistent, brand-colored headers across all screens.
          headerStyle: { backgroundColor: BRAND.navy },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: { fontWeight: '700' },
          headerBackTitleVisible: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        {/* Entry screen: no header (it presents the app itself). */}
        <Stack.Screen
          name="Welcome"
          component={WelcomeScreen}
          options={{ headerShown: false, title: 'Welcome' }}
        />

        {/* Main hub. */}
        <Stack.Screen
          name="Dashboard"
          component={DashboardScreen}
          options={{ title: 'Dashboard' }}
        />

        {/* Announcements (list -> details). */}
        <Stack.Screen
          name="Announcements"
          component={AnnouncementsScreen}
          options={{ title: 'Announcements' }}
        />
        <Stack.Screen
          name="AnnouncementDetails"
          component={AnnouncementDetailsScreen}
          options={{ title: 'Announcement' }}
        />

        {/* Task planner and its create/edit form. The form re-titles
            itself ("New Task"/"Edit Task") based on route params. */}
        <Stack.Screen
          name="TaskPlanner"
          component={TaskPlannerScreen}
          options={{ title: 'Task Planner' }}
        />
        <Stack.Screen
          name="AddEditTask"
          component={AddEditTaskScreen}
          options={{ title: 'New Task' }}
        />

        {/* Settings. */}
        <Stack.Screen
          name="Settings"
          component={SettingsScreen}
          options={{ title: 'Settings' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

/**
 * App - exported root component registered in index.js.
 */
export default function App() {
  return (
    <ThemeProvider>
      <RootNavigator />
    </ThemeProvider>
  );
}
