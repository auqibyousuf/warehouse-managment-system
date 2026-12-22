import React from 'react';
import { Pressable, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme, useColors } from '../../theme';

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
