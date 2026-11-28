/**
 * ============================================================================
 *  ECC STUDENT SUCCESS HUB  --  SettingsScreen (preferences & about)
 *  Course   : CSYS2101 - Introduction to Mobile Application Development
 *
 *  AUTHORS & CONTRIBUTIONS
 *  ---------------------------------------------------------------
 *  Member 4 - Antwon Scott : Settings UI, dark-mode integration and About
 *  Member 3 - Kemario Bailey : Notification permission flow
 *  ---------------------------------------------------------------
 *
 *  WHAT THIS FILE DOES:
 *  Implements the required Settings screen:
 *   - DARK-MODE SWITCH bound to ThemeContext: flipping it re-renders every
 *     screen instantly (Context API state shared across the application)
 *     and the choice is persisted with AsyncStorage.
 *   - NOTIFICATION-PERMISSION CONTROL: requests Android notification
 *     permission through expo-notifications when switched on; explains
 *     how to grant it manually if the user declined, and stores the
 *     preference locally.
 *   - YOUR NAME: powers the personalized Dashboard greeting.
 *   - ABOUT SECTION: app identity, course information and team credits.
 * ============================================================================
 */

import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';

import { useTheme } from '../theme/ThemeContext';
import FeedbackBanner from '../components/FeedbackBanner';
import AppButton from '../components/AppButton';
import { BRAND } from '../theme/colors';
import {
  loadNotificationsPref,
  loadUserName,
  saveNotificationsPref,
  saveUserName,
} from '../utils/storage';

/** Static rows describing the app in the About section. */
const ABOUT_LINES = [
  { icon: 'information-circle-outline', text: 'Version 1.0.0 (Build 1)' },
  {
    icon: 'book-outline',
    text: 'CSYS2101 - Introduction to Mobile Application Development',
  },
  {
    icon: 'school-outline',
    text: 'Council of Community Colleges of Jamaica - Excelsior Community College, Semester I 2026',
  },
  {
    icon: 'code-slash-outline',
    text: 'Built with React Native and Expo',
  },
];

/** Team credits shown in the About section (CSYS2101 Coursework I group). */
const TEAM_CREDITS = [
  'Member 1 - Damonique Riley',
  'Member 2 - Justin Johnson',
  'Member 3 - Kemario Bailey',
  'Member 4 - Antwon Scott',
];

/**
 * Settings screen.
 */
export default function SettingsScreen() {
  const { colors, isDark, toggleTheme } = useTheme();

  /* ------------------------------ State ---------------------------------- */
  const [name, setName] = useState('');
  const [notificationsOn, setNotificationsOn] = useState(false);
  const [banner, setBanner] = useState(null);
  const [bannerKey, setBannerKey] = useState(0);

  /** Show a transient feedback banner (re-keyed to re-animate). */
  const showBanner = useCallback((message, type = 'success') => {
    setBanner({ message, type });
    setBannerKey((k) => k + 1);
  }, []);

  // Load saved preferences once when the screen mounts.
  useEffect(() => {
    loadUserName().then(setName);
    loadNotificationsPref().then((pref) => setNotificationsOn(pref === 'on'));
  }, []);

  /**
   * Persist the user's name (used by the Dashboard greeting).
   */
  const handleSaveName = async () => {
    const saved = await saveUserName(name);
    showBanner(
      saved ? 'Name saved. Your greeting has been updated.' : 'Could not save your name. Please try again.',
      saved ? 'success' : 'error'
    );
  };

  /**
   * Notification switch handler.
   * Enabling asks Android for the POST_NOTIFICATIONS permission (required
   * on Android 13+); disabling simply records the preference locally.
   * @param {boolean} wantEnabled next switch position
   */
  const handleNotificationsToggle = async (wantEnabled) => {
    if (!wantEnabled) {
      setNotificationsOn(false);
      await saveNotificationsPref('off');
      showBanner('Notifications turned off.', 'info');
      return;
    }

    try {
      // Check current permission status first.
      const current = await Notifications.getPermissionsAsync();
      let granted = Boolean(current?.granted);

      // Ask the OS only when we can (Android 13+ requires the request).
      if (!granted && current?.canAskAgain !== false) {
        const request = await Notifications.requestPermissionsAsync();
        granted = Boolean(request?.granted);
      }

      if (granted) {
        setNotificationsOn(true);
        await saveNotificationsPref('on');
        showBanner('Notifications enabled. You will receive campus alerts.', 'success');
      } else {
        // Permission denied: explain how to enable manually.
        setNotificationsOn(false);
        await saveNotificationsPref('off');
        Alert.alert(
          'Permission needed',
          'To receive campus alerts, allow notifications for ECC Student Success Hub in Android Settings > Apps > ECC Student Success Hub > Notifications.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      // Not available on this platform (e.g. Expo Go web preview).
      setNotificationsOn(false);
      Alert.alert(
        'Not available',
        'Notification permissions are not available on this device or platform.',
        [{ text: 'OK' }]
      );
    }
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={['bottom', 'left', 'right']}
    >
      <StatusBar style="light" />

      {/* Saved / error feedback */}
      <FeedbackBanner
        key={bannerKey}
        visible={Boolean(banner)}
        message={banner?.message ?? ''}
        type={banner?.type ?? 'info'}
        onDone={() => setBanner(null)}
      />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* ---------- Your name ---------- */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Profile
        </Text>
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <Text style={[styles.fieldLabel, { color: colors.subtext }]}>
            Your name (shown on the Dashboard greeting)
          </Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="e.g. Jane Brown"
            placeholderTextColor={colors.subtext}
            accessibilityLabel="Your name input"
            style={[
              styles.nameInput,
              { borderColor: colors.border, color: colors.text },
            ]}
          />
          <AppButton
            label="Save name"
            onPress={handleSaveName}
            variant="primary"
            icon="checkmark-outline"
            accessibilityLabel="Save your name"
          />
        </View>

        {/* ---------- Appearance: dark mode ---------- */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Appearance
        </Text>
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <View style={styles.settingRow}>
            <View style={styles.settingIcon}>
              <Ionicons
                name={isDark ? 'moon' : 'sunny'}
                size={22}
                color={colors.accent}
              />
            </View>
            <View style={styles.settingTextBlock}>
              <Text style={[styles.settingTitle, { color: colors.text }]}>
                Dark mode
              </Text>
              <Text style={[styles.settingDesc, { color: colors.subtext }]}>
                Applies instantly across the whole app and is remembered.
              </Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{
                false: colors.surfaceAlt,
                true: colors.primary,
              }}
              thumbColor="#FFFFFF"
              accessibilityLabel="Enable or disable dark mode"
            />
          </View>
        </View>

        {/* ---------- Notifications ---------- */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Notifications
        </Text>
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <View style={styles.settingRow}>
            <View style={styles.settingIcon}>
              <Ionicons
                name="notifications-outline"
                size={22}
                color={colors.primary}
              />
            </View>
            <View style={styles.settingTextBlock}>
              <Text style={[styles.settingTitle, { color: colors.text }]}>
                Campus alerts
              </Text>
              <Text style={[styles.settingDesc, { color: colors.subtext }]}>
                Get notified about urgent announcements and deadlines.
              </Text>
            </View>
            <Switch
              value={notificationsOn}
              onValueChange={handleNotificationsToggle}
              trackColor={{
                false: colors.surfaceAlt,
                true: colors.primary,
              }}
              thumbColor="#FFFFFF"
              accessibilityLabel="Enable or disable campus notifications"
            />
          </View>
        </View>

        {/* ---------- About ---------- */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          About
        </Text>
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          {/* App identity row */}
          <View style={styles.aboutHeader}>
            <View style={styles.aboutLogo}>
              <Ionicons name="school" size={26} color={BRAND.navy} />
            </View>
            <View>
              <Text style={[styles.aboutAppName, { color: colors.text }]}>
                ECC Student Success Hub
              </Text>
              <Text style={[styles.aboutTagline, { color: colors.subtext }]}>
                Announcements, tasks and settings in one place.
              </Text>
            </View>
          </View>

          {ABOUT_LINES.map((line) => (
            <View key={line.text} style={styles.aboutRow}>
              <Ionicons name={line.icon} size={16} color={colors.subtext} />
              <Text style={[styles.aboutText, { color: colors.subtext }]}>
                {line.text}
              </Text>
            </View>
          ))}

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <Text style={[styles.creditsTitle, { color: colors.text }]}>
            Development team
          </Text>
          {TEAM_CREDITS.map((credit) => (
            <Text key={credit} style={[styles.creditText, { color: colors.subtext }]}>
              {credit}
            </Text>
          ))}
        </View>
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
  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginTop: 8,
    marginBottom: 10,
  },
  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 13,
    marginBottom: 8,
  },
  nameInput: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: 12,
    minHeight: 50,
    paddingHorizontal: 14,
    fontSize: 15,
    marginBottom: 12,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  settingTextBlock: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  settingDesc: {
    fontSize: 12.5,
    lineHeight: 17,
    marginTop: 2,
  },
  aboutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  aboutLogo: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: BRAND.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  aboutAppName: {
    fontSize: 16,
    fontWeight: '800',
  },
  aboutTagline: {
    fontSize: 12.5,
    marginTop: 2,
  },
  aboutRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginTop: 10,
  },
  aboutText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: 14,
  },
  creditsTitle: {
    fontSize: 14,
    fontWeight: '800',
    marginBottom: 6,
  },
  creditText: {
    fontSize: 13,
    lineHeight: 20,
  },
});
