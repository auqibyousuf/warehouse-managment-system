import React from 'react';
import { Pressable } from 'react-native';
import { theme } from '../../theme';
import { Button, ButtonProps } from '../primitives/Button';
import { Card } from '../primitives/Card';
import { Row } from '../primitives/Row';

export interface ActionCardAction {
  label: string;
  onPress: () => void;
  icon?: ButtonProps['leftIcon'];
  variant?: ButtonProps['variant'];
  loading?: boolean;
  disabled?: boolean;
}

export interface ActionCardProps {
  /** What the top of the card shows. Tapping it runs `onPress`. */
  header: React.ReactNode;
  onPress: () => void;
  /** Screen-reader name for the tappable header. */
  accessibilityLabel: string;
  /** Buttons under the header, sharing the width equally. */
  actions?: ActionCardAction[];
}

/**
 * A list card whose body opens the details while its buttons act on the item, e.g. Edit and Run
 * again. The body and the buttons are separate touch targets so no button sits inside another.
 */
export const ActionCard: React.FC<ActionCardProps> = ({
  header,
  onPress,
  accessibilityLabel,
  actions = [],
}) => (
  <Card variant="elevated" padding="compact">
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} onPress={onPress}>
      {header}
    </Pressable>
    {actions.length > 0 && (
      <Row gap="sm" style={{ marginTop: theme.spacing.sm }}>
        {actions.map((a) => (
          <Button
            key={a.label}
            label={a.label}
            variant={a.variant ?? 'subtle'}
            size="sm"
            leftIcon={a.icon}
            loading={a.loading}
            disabled={a.disabled}
            style={{ flex: 1 }}
            onPress={a.onPress}
          />
        ))}
      </Row>
    )}
  </Card>
);

export default ActionCard;
