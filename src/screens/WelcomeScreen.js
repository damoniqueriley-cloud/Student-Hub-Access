/**
 * ============================================================================
 *  ECC STUDENT SUCCESS HUB  --  WelcomeScreen (entry screen)
 *  Course   : CSYS2101 - Introduction to Mobile Application Development
 *
 *  AUTHORS & CONTRIBUTIONS
 *  ---------------------------------------------------------------
 *  Member 1 - Damonique Riley : Screen layout and entrance animation
 *  Member 4 - Antwon Scott : Copy (purpose statement) and contrast checks
 *  ---------------------------------------------------------------
 *
 *  WHAT THIS FILE DOES:
 *  Implements the required Welcome screen:
 *   - displays the application name (ECC Student Success Hub),
 *   - a brief purpose statement,
 *   - a "Get Started" button that opens the Dashboard,
 *   - a simple ENTRANCE ANIMATION built with React Native's Animated API:
 *     the logo springs in, then the text and button fade/slide up in a
 *     staggered sequence. Animations are cleaned up on unmount.
 * ============================================================================
 */

import React, { useEffect, useRef } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import AppButton from '../components/AppButton';
import { BRAND } from '../theme/colors';

/** Feature highlights shown under the purpose statement. */
const HIGHLIGHTS = [
  { icon: 'notifications-outline', text: 'Read college announcements' },
  { icon: 'checkbox-outline', text: 'Organize your academic tasks' },
  { icon: 'settings-outline', text: 'Personalize app settings' },
];

/**
 * Welcome screen - the first screen shown when the app launches.
 * @param {{navigation: object}} props navigation prop injected by React Navigation
 */
export default function WelcomeScreen({ navigation }) {
  // Animation values: logo fades + springs; text and button slide up.
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const logoScale = useRef(new Animated.Value(0.6)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;
  const textTranslate = useRef(new Animated.Value(26)).current;
  const buttonOpacity = useRef(new Animated.Value(0)).current;
  const buttonTranslate = useRef(new Animated.Value(26)).current;

  /**
   * Run the staggered entrance sequence once, when the screen mounts.
   * The returned cleanup stops animations if the user navigates away.
   */
  useEffect(() => {
    const sequence = Animated.stagger(200, [
      // 1) Logo springs into view.
      Animated.parallel([
        Animated.timing(logoOpacity, {
          toValue: 1,
          duration: 550,
          useNativeDriver: true,
        }),
        Animated.spring(logoScale, {
          toValue: 1,
          friction: 5,
          useNativeDriver: true,
        }),
      ]),
      // 2) Title + purpose statement slide up and fade in.
      Animated.parallel([
        Animated.timing(textOpacity, {
          toValue: 1,
          duration: 480,
          useNativeDriver: true,
        }),
        Animated.timing(textTranslate, {
          toValue: 0,
          duration: 480,
          useNativeDriver: true,
        }),
      ]),
      // 3) Feature rows and the button follow.
      Animated.parallel([
        Animated.timing(buttonOpacity, {
          toValue: 1,
          duration: 480,
          useNativeDriver: true,
        }),
        Animated.timing(buttonTranslate, {
          toValue: 0,
          duration: 480,
          useNativeDriver: true,
        }),
      ]),
    ]);
    sequence.start();
    return () => sequence.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Get Started: replace Welcome so Back cannot return to this intro. */
  const handleGetStarted = () => {
    navigation.replace('Dashboard');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />

      {/* Decorative background circles (brand depth, purely visual). */}
      <View style={[styles.decoCircle, styles.decoCircleLarge]} />
      <View style={[styles.decoCircle, styles.decoCircleSmall]} />

      <View style={styles.container}>
        {/* Animated application logo: gold circle + graduation icon. */}
        <Animated.View
          style={[
            styles.logoCircle,
            { opacity: logoOpacity, transform: [{ scale: logoScale }] },
          ]}
        >
          <Ionicons name="school" size={62} color={BRAND.navy} />
        </Animated.View>

        {/* Animated text block: app name + purpose statement. */}
        <Animated.View
          style={{
            opacity: textOpacity,
            transform: [{ translateY: textTranslate }],
            alignItems: 'center',
          }}
        >
          <Text style={styles.title}>ECC Student Success Hub</Text>
          <Text style={styles.purpose}>
            Your one-stop companion for college announcements, academic tasks
            and campus life at Excelsior Community College.
          </Text>
        </Animated.View>

        {/* Animated button block: highlights + Get Started. */}
        <Animated.View
          style={{
            opacity: buttonOpacity,
            transform: [{ translateY: buttonTranslate }],
            alignItems: 'center',
            width: '100%',
          }}
        >
          <View style={styles.highlightList}>
            {HIGHLIGHTS.map((item) => (
              <View key={item.text} style={styles.highlightRow}>
                <Ionicons name={item.icon} size={16} color={BRAND.gold} />
                <Text style={styles.highlightText}>{item.text}</Text>
              </View>
            ))}
          </View>

          <AppButton
            label="Get Started"
            onPress={handleGetStarted}
            variant="accent"
            icon="arrow-forward"
            accessibilityLabel="Get Started - open the Dashboard"
            style={styles.button}
          />
        </Animated.View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: BRAND.navy,
  },
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  decoCircle: {
    position: 'absolute',
    borderRadius: 999,
  },
  decoCircleLarge: {
    width: 260,
    height: 260,
    top: -80,
    right: -70,
    backgroundColor: 'rgba(242, 176, 30, 0.14)',
  },
  decoCircleSmall: {
    width: 150,
    height: 150,
    bottom: 40,
    left: -50,
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
  },
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: BRAND.gold,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
  },
  title: {
    fontSize: 30,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  purpose: {
    fontSize: 15,
    lineHeight: 23,
    color: 'rgba(255, 255, 255, 0.86)',
    textAlign: 'center',
    marginTop: 14,
    maxWidth: 320,
  },
  highlightList: {
    marginTop: 26,
    marginBottom: 34,
    gap: 10,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  highlightText: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.92)',
  },
  button: {
    width: 240,
  },
});
