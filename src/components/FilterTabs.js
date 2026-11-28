/**
 * ============================================================================
 *  ECC STUDENT SUCCESS HUB  --  FilterTabs (All / Active / Completed)
 *  Course   : CSYS2101 - Introduction to Mobile Application Development
 *
 *  AUTHORS & CONTRIBUTIONS
 *  ---------------------------------------------------------------
 *  Member 2 - Justin Johnson : Task filtering UI
 *  ---------------------------------------------------------------
 *
 *  WHAT THIS FILE DOES:
 *  Horizontal segmented control used by the Task Planner to satisfy the
 *  requirement "Tasks must be filterable by All, Active and Completed".
 *  Each tab shows a live count badge; the active tab is highlighted with
 *  the primary color. Every tab exposes an accessibility label.
 * ============================================================================
 */

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '../theme/ThemeContext';

/**
 * @param {object} props
 * @param {Array<{key: string, label: string}>} props.tabs tab definitions
 * @param {string} props.activeKey currently selected tab key
 * @param {(key: string) => void} props.onChange selection handler
 * @param {Record<string, number>} props.counts item counts per tab
 */
export default function FilterTabs({ tabs, activeKey, onChange, counts }) {
  const { colors } = useTheme();

  return (
    <View
      style={[styles.row, { backgroundColor: colors.surfaceAlt }]}
      accessibilityRole="tablist"
    >
      {tabs.map((tab) => {
        const isActive = tab.key === activeKey;
        const count = counts?.[tab.key] ?? 0;

        return (
          <Pressable
            key={tab.key}
            onPress={() => onChange(tab.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={`${tab.label} tasks (${count})`}
            style={[
              styles.tab,
              isActive && { backgroundColor: colors.primary },
            ]}
          >
            <Text
              style={[
                styles.tabText,
                { color: isActive ? colors.onPrimary : colors.subtext },
              ]}
            >
              {tab.label}
            </Text>
            <View
              style={[
                styles.countBadge,
                { backgroundColor: isActive ? colors.onPrimary : colors.surface },
              ]}
            >
              <Text
                style={[
                  styles.countText,
                  { color: isActive ? colors.primary : colors.subtext },
                ]}
              >
                {count}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    borderRadius: 14,
    padding: 4,
    gap: 4,
  },
  tab: {
    flex: 1, // Flexbox: tabs share width equally and stay responsive
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 40,
    borderRadius: 10,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '700',
  },
  countBadge: {
    minWidth: 22,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 999,
    alignItems: 'center',
  },
  countText: {
    fontSize: 11,
    fontWeight: '800',
  },
});
