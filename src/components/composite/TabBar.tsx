import React, { useMemo } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { tapSelection } from '../../utils/haptics';
import { theme, useColors, ColorTokens } from '../../theme';
import { Typography } from '../primitives/Typography';
import { Icon } from '../primitives/Icon';
import { Ionicons } from '@expo/vector-icons';

export type NavTabId = 'home' | 'batches' | 'recipes' | 'stock' | 'invoices';

export interface TabItem {
  id: NavTabId;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  badgeCount?: number;
}

export interface TabBarProps {
  activeTab: NavTabId;
  onTabChange: (tab: NavTabId) => void;
  tabs?: TabItem[];
}

export const defaultTabs: TabItem[] = [
  { id: 'home', label: 'Home', icon: 'checkmark-circle-outline' },
  { id: 'batches', label: 'Batches', icon: 'flask-outline' },
  { id: 'recipes', label: 'Recipes', icon: 'book-outline' },
  { id: 'stock', label: 'Stock', icon: 'archive-outline' },
  { id: 'invoices', label: 'Invoices', icon: 'receipt-outline' },
];

export const TabBar: React.FC<TabBarProps> = ({ activeTab, onTabChange, tabs = defaultTabs }) => {
  const colors = useColors();
  const styles = useMemo(() => createStyles(colors), [colors]);
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: Math.max(insets.bottom, theme.spacing.sm) }]}>
      {/* A floating pill: the active tab opens up to show its name, the others are icons. */}
      <View style={styles.pill} accessibilityRole="tablist">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <Pressable
              key={tab.id}
              onPress={() => {
                tapSelection();
                onTabChange(tab.id);
              }}
              style={({ pressed }) => [
                styles.tab,
                isActive && styles.tabActive,
                pressed && !isActive && { opacity: 0.6 },
              ]}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: isActive }}
            >
              <View
                style={[
                  styles.iconBox,
                  isActive && tab.badgeCount ? { marginRight: theme.spacing.sm } : null,
                ]}
              >
                <Icon
                  name={isActive ? (tab.icon.replace('-outline', '') as typeof tab.icon) : tab.icon}
                  size={22}
                  color={isActive ? 'brandPrimary' : 'muted'}
                />
                {tab.badgeCount !== undefined && tab.badgeCount > 0 && (
                  <View style={styles.badge}>
                    <Typography variant="badgeText" color="onBrand" style={styles.badgeText}>
                      {tab.badgeCount > 99 ? '99+' : tab.badgeCount}
                    </Typography>
                  </View>
                )}
              </View>
              {isActive ? (
                <Typography
                  variant="bodySmall"
                  weight="semibold"
                  numberOfLines={1}
                  style={{ color: colors.brand.primary }}
                >
                  {tab.label}
                </Typography>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
};

const createStyles = (colors: ColorTokens) =>
  StyleSheet.create({
    container: {
      backgroundColor: colors.background.canvas,
      paddingHorizontal: theme.spacing.base,
      paddingTop: theme.spacing.xs,
    },
    pill: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      height: 64,
      padding: theme.spacing.xs,
      borderRadius: theme.radii.full,
      backgroundColor: colors.background.surface,
      borderWidth: 1,
      borderColor: colors.border.subtle,
      ...theme.shadows.lg,
    },
    tab: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: theme.spacing.xs,
      height: 52,
      minWidth: 48,
      paddingHorizontal: theme.spacing.sm,
      borderRadius: theme.radii.full,
    },
    tabActive: {
      backgroundColor: colors.brand.wash,
      paddingHorizontal: theme.spacing.md,
    },
    iconBox: {
      position: 'relative',
      alignItems: 'center',
      justifyContent: 'center',
      width: 28,
      height: 24,
    },
    badge: {
      position: 'absolute',
      top: -6,
      right: -8,
      backgroundColor: colors.accent.error,
      minWidth: 16,
      alignItems: 'center',
      borderRadius: theme.radii.full,
      paddingHorizontal: theme.spacing.xs,
      paddingVertical: theme.spacing.hairline,
    },
    badgeText: {
      fontSize: theme.typography.fontSizes.xxs,
    },
  });

export default TabBar;
