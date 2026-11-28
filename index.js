/**
 * ============================================================================
 *  ECC STUDENT SUCCESS HUB  --  Application entry point
 *  Course   : CSYS2101 - Introduction to Mobile Application Development
 *  College  : Council of Community Colleges of Jamaica (Excelsior Community College)
 *  Semester : I, 2026/2027
 *
 *  AUTHORS & CONTRIBUTIONS
 *  ---------------------------------------------------------------
 *  Member 1 - Damonique Riley : Project lead - navigation architecture, App.js
 *  Member 2 - Justin Johnson : Task Planner and Add/Edit Task screens
 *  Member 3 - Kemario Bailey : Announcements screens and API service layer
 *  Member 4 - Antwon Scott : Theme system, Settings screen and documentation
 *  ---------------------------------------------------------------
 *
 *  WHAT THIS FILE DOES:
 *  This is the first file React Native executes. It imports the root
 *  <App /> component from App.js and registers it with Expo's runtime
 *  so the application boots correctly on Android, iOS and web.
 * ============================================================================
 */

import { registerRootComponent } from 'expo';

import App from './App';

// registerRootComponent ensures the environment is set up appropriately
// whether the app runs in Expo Go or a compiled native build.
registerRootComponent(App);
