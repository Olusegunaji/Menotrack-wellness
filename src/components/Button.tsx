import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { radius, spacing } from '@/constants/spacing';
import { typography } from '@/constants/typography';

type Variant = 'primary' | 'accent' | 'secondary' | 'outline' | 'ghost';

interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  fullWidth?: boolean;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
  fullWidth = true,
}: ButtonProps) {
  const { theme } = useTheme();

  const backgroundFor: Record<Variant, string> = {
    primary: theme.primary,
    accent: theme.accent,
    secondary: theme.secondaryLight,
    outline: 'transparent',
    ghost: 'transparent',
  };
  const textColorFor: Record<Variant, string> = {
    primary: theme.onPrimary,
    accent: theme.onAccent,
    secondary: theme.secondaryDark,
    outline: theme.primary,
    ghost: theme.primary,
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        fullWidth && styles.fullWidth,
        { backgroundColor: backgroundFor[variant], opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
        variant === 'outline' && { borderWidth: 1.5, borderColor: theme.primary },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={textColorFor[variant]} />
      ) : (
        <Text style={[typography.bodyMedium, { color: textColorFor[variant] }]}>{label}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingVertical: spacing.md - 2,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidth: {
    width: '100%',
  },
});
