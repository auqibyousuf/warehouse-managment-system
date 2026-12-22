import React from 'react';
import { Pressable, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme, useColors } from '../../theme';
import { Icon } from '../primitives/Icon';
import { Typography } from '../primitives/Typography';

export interface HeroCardProps {
  children: React.ReactNode;
  onPress?: () => void;
  accessibilityLabel?: string;
}

/** The big card at the top of a screen: a soft indigo-to-violet gradient with light text on it. */
export const HeroCard: React.FC<HeroCardProps> = ({ children, onPress, accessibilityLabel }) => {
  const colors = useColors();
  const body = (
    <LinearGradient
      colors={[colors.hero.from, colors.hero.to]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{
        borderRadius: theme.radii.xxl,
        padding: theme.spacing.lg,
        overflow: 'hidden',
      }}
    >
      {/* Two soft discs give the gradient some depth without an image. */}
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          right: -40,
          top: -40,
          width: 160,
          height: 160,
          borderRadius: 80,
          backgroundColor: colors.hero.chip,
        }}
      />
      <View
        pointerEvents="none"
        style={{
          position: 'absolute',
          right: 40,
          bottom: -60,
          width: 120,
          height: 120,
          borderRadius: 60,
          backgroundColor: colors.hero.chip,
          opacity: 0.6,
        }}
      />
      {children}
    </LinearGradient>
  );
  if (!onPress) return body;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => ({ transform: [{ scale: pressed ? 0.985 : 1 }] })}
    >
      {body}
    </Pressable>
  );
};

export default HeroCard;

export interface HeroSummaryProps {
  /** Small caps label above the big figure. */
  label: string;
  /** The big figure, e.g. "3" or "₹77,100". */
  value: string;
  /** Text after the figure, e.g. "batches". */
  unit?: string;
  stats?: { label: string; value: string }[];
  actions?: {
    label: string;
    icon: React.ComponentProps<typeof Icon>['name'];
    onPress: () => void;
  }[];
}

/** A hero card with one big figure, a row of small figures and buttons. Used at the top of list screens. */
export const HeroSummary: React.FC<HeroSummaryProps> = ({ label, value, unit, stats, actions }) => {
  const colors = useColors();
  return (
    <HeroCard>
      <View style={{ gap: theme.spacing.md }}>
        <View>
          <Typography variant="label" style={{ color: colors.hero.textMuted }}>
            {label}
          </Typography>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: theme.spacing.sm }}>
            <Typography variant="display" tabular style={{ color: colors.hero.text }}>
              {value}
            </Typography>
            {unit ? (
              <Typography
                variant="bodyLarge"
                style={{ color: colors.hero.textMuted, marginBottom: 6 }}
              >
                {unit}
              </Typography>
            ) : null}
          </View>
        </View>

        {stats && stats.length > 0 ? (
          <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
            {stats.map((s) => (
              <View
                key={s.label}
                style={{
                  flex: 1,
                  backgroundColor: colors.hero.chip,
                  borderRadius: theme.radii.md,
                  paddingVertical: theme.spacing.sm,
                  paddingHorizontal: theme.spacing.md,
                }}
              >
                <Typography variant="caption" style={{ color: colors.hero.textMuted }}>
                  {s.label}
                </Typography>
                <Typography
                  variant="dataMedium"
                  tabular
                  numberOfLines={1}
                  style={{ color: colors.hero.text }}
                >
                  {s.value}
                </Typography>
              </View>
            ))}
          </View>
        ) : null}

        {actions && actions.length > 0 ? (
          <View style={{ flexDirection: 'row', gap: theme.spacing.sm }}>
            {actions.map((a, i) => (
              <Pressable
                key={a.label}
                onPress={a.onPress}
                accessibilityRole="button"
                accessibilityLabel={a.label}
                style={({ pressed }) => ({
                  flex: 1,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: theme.spacing.xs,
                  height: 44,
                  borderRadius: theme.radii.md,
                  // The first action is the main one: solid white. Others are see-through.
                  backgroundColor: i === 0 ? '#ffffff' : colors.hero.chip,
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                })}
              >
                <Icon name={a.icon} size={18} color={i === 0 ? 'brandPrimary' : 'onBrand'} />
                <Typography
                  variant="bodySmall"
                  weight="semibold"
                  style={{ color: i === 0 ? colors.brand.primary : colors.hero.text }}
                >
                  {a.label}
                </Typography>
              </Pressable>
            ))}
          </View>
        ) : null}
      </View>
    </HeroCard>
  );
};
