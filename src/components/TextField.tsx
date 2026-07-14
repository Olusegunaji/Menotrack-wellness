import React from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { radius, spacing } from '@/constants/spacing';
import { typography } from '@/constants/typography';

interface TextFieldProps extends Omit<TextInputProps, 'style'> {
  label?: string;
}

export function TextField({ label, multiline, ...rest }: TextFieldProps) {
  const { theme } = useTheme();
  return (
    <View style={styles.wrapper}>
      {label ? <Text style={[typography.bodyMedium, { color: theme.text, marginBottom: spacing.xs }]}>{label}</Text> : null}
      <TextInput
        {...rest}
        multiline={multiline}
        placeholderTextColor={theme.textMuted}
        style={[
          styles.input,
          typography.body,
          {
            color: theme.text,
            backgroundColor: theme.surface,
            borderColor: theme.border,
            height: multiline ? 100 : undefined,
            textAlignVertical: multiline ? 'top' : 'center',
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: spacing.md,
  },
  input: {
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.sm + 2,
  },
});
