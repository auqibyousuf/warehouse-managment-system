import React from 'react';
import { Pressable } from 'react-native';
import { theme, useColors } from '../../theme';
import {
  Box,
  Button,
  Card,
  Icon,
  IconTile,
  ProgressBar,
  Row,
  Stack,
  Typography,
} from '../../components';

export interface GetStartedStep {
  done: boolean;
  title: string;
  description: string;
  action: string;
  onPress: () => void;
}

export interface GetStartedProps {
  steps: GetStartedStep[];
  /** Full welcome card for a brand-new business; compact checklist once it has begun. */
  hero?: boolean;
  /** One slim row showing only the next step, for a business that has already begun. */
  compact?: boolean;
}

/** Guides a new business from nothing to its first batch. Every step is a real, tickable state. */
export const GetStarted: React.FC<GetStartedProps> = ({ steps, hero, compact }) => {
  const colors = useColors();
  const done = steps.filter((s) => s.done).length;
  const current = steps.findIndex((s) => !s.done);

  if (compact && current >= 0) {
    const next = steps[current];
    return (
      <Card variant="elevated" padding="compact">
        <Row gap="md" align="center">
          <IconTile icon="flag" tone="primary" size={40} />
          <Box flex={1}>
            <Typography variant="title" color="primary">
              {next.title}
            </Typography>
            <Typography variant="caption" color="muted">
              Step {done + 1} of {steps.length} · {next.description}
            </Typography>
          </Box>
          <Button label={next.action} size="sm" onPress={next.onPress} />
        </Row>
      </Card>
    );
  }

  return (
    <Card variant="elevated" padding="normal">
      <Stack gap="md">
        {hero ? (
          <Row gap="md" align="center">
            <IconTile icon="sparkles" tone="primary" size={40} />
            <Box flex={1}>
              <Typography variant="h3" color="primary">
                Welcome to BatchIQ
              </Typography>
              <Typography variant="bodySmall" color="secondary">
                Set up in {steps.length} quick steps. Everything is yours to change later.
              </Typography>
            </Box>
          </Row>
        ) : (
          <Typography variant="title" color="primary">
            Get started
          </Typography>
        )}

        <Box>
          <ProgressBar
            value={done / steps.length}
            color={colors.brand.primary}
            height={8}
            accessibilityLabel={`${done} of ${steps.length} steps done`}
          />
          <Typography variant="caption" color="muted" style={{ marginTop: theme.spacing.xs }}>
            {done} of {steps.length} done
          </Typography>
        </Box>

        <Stack gap="sm">
          {steps.map((step, index) => {
            const isCurrent = index === current;
            return (
              <Pressable
                key={step.title}
                disabled={step.done}
                onPress={step.onPress}
                accessibilityRole="button"
                accessibilityLabel={`${step.title}. ${step.done ? 'Done' : step.action}`}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: theme.spacing.md,
                  padding: theme.spacing.md,
                  borderRadius: theme.radii.md,
                  backgroundColor: isCurrent
                    ? colors.brand.wash
                    : colors.background.surfaceSecondary,
                  borderWidth: 1,
                  borderColor: isCurrent ? colors.brand.light : 'transparent',
                  opacity: step.done ? 0.7 : 1,
                }}
              >
                <Icon
                  name={step.done ? 'checkmark-circle' : 'ellipse-outline'}
                  size={24}
                  color={step.done ? 'success' : isCurrent ? 'brandPrimary' : 'muted'}
                />
                <Box flex={1}>
                  <Typography variant="title" color={step.done ? 'muted' : 'primary'}>
                    {step.title}
                  </Typography>
                  <Typography variant="bodySmall" color="secondary">
                    {step.description}
                  </Typography>
                </Box>
                {isCurrent ? (
                  <Button label={step.action} size="sm" onPress={step.onPress} />
                ) : !step.done ? (
                  <Icon name="chevron-forward" size={18} color="subtle" />
                ) : null}
              </Pressable>
            );
          })}
        </Stack>
      </Stack>
    </Card>
  );
};

export default GetStarted;
