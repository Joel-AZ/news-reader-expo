import { forwardRef, type ReactNode } from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from 'react-native';
import { colors, radius, spacing, typography } from '@/constants/theme';

type Props = TextInputProps & {
  label: string;
  error?: string;
  leftAdornment?: ReactNode;
  rightAdornment?: ReactNode;
};

export const Input = forwardRef<TextInput, Props>(
  ({ label, error, leftAdornment, rightAdornment, style, ...rest }, ref) => {
    return (
      <View style={styles.field}>
        <Text style={styles.label}>{label}</Text>
        <View style={[styles.wrap, !!error && styles.wrapError]}>
          {leftAdornment ? (
            <View style={styles.leftAdornment}>{leftAdornment}</View>
          ) : null}
          <TextInput
            ref={ref}
            placeholderTextColor={colors.textMuted}
            style={[styles.input, style]}
            {...rest}
          />
          {rightAdornment ? (
            <View style={styles.rightAdornment}>{rightAdornment}</View>
          ) : null}
        </View>
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View>
    );
  },
);

Input.displayName = 'Input';

const styles = StyleSheet.create({
  field: {
    gap: spacing.xs,
  },
  label: {
    ...typography.bodyStrong,
    color: colors.text,
  },
  wrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    minHeight: 52,
  },
  wrapError: {
    borderColor: colors.danger,
  },
  input: {
    ...typography.body,
    color: colors.text,
    flex: 1,
    paddingVertical: spacing.md,
  },
  leftAdornment: {
    paddingRight: spacing.sm,
  },
  rightAdornment: {
    paddingLeft: spacing.sm,
  },
  error: {
    ...typography.caption,
    color: colors.danger,
  },
});
