import React from 'react';
import { Pressable } from 'react-native';
import { theme, useColors } from '../../theme';
import { Icon, Row, Typography } from '../../components';
import { Ionicons } from '@expo/vector-icons';

export interface QuickAction {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
}

/** Four big, easy-to-hit shortcuts for the things done every day. */
export const QuickActions: React.FC<{ actions: QuickAction[] }> = ({ actions }) => {
  const colors = useColors();
  return (
    <Row gap="sm" align="stretch">
      {actions.map((a) => (
        <Pressable
          key={a.label}
          onPress={a.onPress}
          accessibilityRole="button"
          accessibilityLabel={a.label}
          style={({ pressed }) => ({
            flex: 1,
            alignItems: 'center',
            gap: theme.spacing.xs,
            paddingVertical: theme.spacing.md,
            borderRadius: theme.radii.xl,
            backgroundColor: colors.background.surface,
            borderWidth: 1,
            borderColor: colors.border.subtle,
            transform: [{ scale: pressed ? 0.96 : 1 }],
            ...theme.shadows.card,
          })}
        >
          <Icon name={a.icon} size={24} color="brandPrimary" />
          <Typography variant="bodySmall" weight="semibold" color="primary" align="center">
            {a.label}
          </Typography>
        </Pressable>
      ))}
    </Row>
  );
};

export default QuickActions;
