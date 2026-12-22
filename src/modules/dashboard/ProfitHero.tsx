import React from 'react';
import { View } from 'react-native';
import { theme, useColors } from '../../theme';
import { useMoney } from '../../hooks/useMoney';
import { Box, HeroCard, Row, Stack, Typography } from '../../components';

export interface DayTotal {
  label: string;
  value: number;
}

export interface ProfitHeroProps {
  periodLabel: string;
  profit: number;
  sales: number;
  costs: number;
  pending: number;
  /** Sales for the last few days, oldest first. Real invoice totals only. */
  days: DayTotal[];
  onPress: () => void;
}

const Mini: React.FC<{ label: string; value: string }> = ({ label, value }) => {
  const colors = useColors();
  return (
    <Box
      flex={1}
      style={{
        backgroundColor: colors.hero.chip,
        borderRadius: theme.radii.md,
        paddingVertical: theme.spacing.sm,
        paddingHorizontal: theme.spacing.md,
      }}
    >
      <Typography variant="caption" style={{ color: colors.hero.textMuted }}>
        {label}
      </Typography>
      <Typography
        variant="dataMedium"
        tabular
        numberOfLines={1}
        style={{ color: colors.hero.text }}
      >
        {value}
      </Typography>
    </Box>
  );
};

/** The first thing on Home: how much profit the business made, with where it came from. */
export const ProfitHero: React.FC<ProfitHeroProps> = ({
  periodLabel,
  profit,
  sales,
  costs,
  pending,
  days,
  onPress,
}) => {
  const money = useMoney();
  const colors = useColors();
  const max = Math.max(...days.map((d) => d.value), 0);

  return (
    <HeroCard onPress={onPress} accessibilityLabel={`Profit ${periodLabel}. Tap for details`}>
      <Stack gap="md">
        <Box>
          <Typography variant="label" style={{ color: colors.hero.textMuted }}>
            Profit {periodLabel}
          </Typography>
          <Typography variant="display" tabular style={{ color: colors.hero.text }}>
            {money(profit)}
          </Typography>
        </Box>

        <Row gap="sm">
          <Mini label="Sales" value={money(sales)} />
          <Mini label="Costs" value={money(costs)} />
          <Mini label="Pending" value={money(pending)} />
        </Row>

        {max > 0 ? (
          <Box>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'flex-end',
                justifyContent: 'space-between',
                height: 56,
                gap: theme.spacing.xs,
              }}
            >
              {days.map((d, i) => (
                <View
                  key={`${d.label}-${i}`}
                  style={{
                    flex: 1,
                    height: Math.max(4, (d.value / max) * 56),
                    borderRadius: theme.radii.xs,
                    backgroundColor:
                      i === days.length - 1 ? colors.hero.text : colors.hero.textMuted,
                    opacity: i === days.length - 1 ? 1 : 0.55,
                  }}
                />
              ))}
            </View>
            <Row justify="space-between" style={{ marginTop: theme.spacing.xs }}>
              {days.map((d, i) => (
                <Typography
                  key={`${d.label}-l-${i}`}
                  variant="caption"
                  align="center"
                  style={{ flex: 1, color: colors.hero.textMuted }}
                >
                  {d.label}
                </Typography>
              ))}
            </Row>
          </Box>
        ) : (
          <Typography variant="bodySmall" style={{ color: colors.hero.textMuted }}>
            Your sales of the last 7 days will show here.
          </Typography>
        )}
      </Stack>
    </HeroCard>
  );
};

export default ProfitHero;
