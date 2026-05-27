import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '@/constants/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

type SectionProps = {
  title: string;
  children: ReactNode;
};

export const ListSection = ({ title, children }: SectionProps) => (
  <View style={styles.section}>
    <Text style={styles.sectionLabel}>{title}</Text>
    <View style={styles.sectionCard}>{children}</View>
  </View>
);

type RowProps = {
  icon: IconName;
  label: string;
  value?: string;
  right?: ReactNode;
  onPress?: () => void;
  disabled?: boolean;
};

export const ListRow = ({ icon, label, value, right, onPress, disabled }: RowProps) => {
  const isTappable = !!onPress && !disabled;
  return (
    <Pressable
      accessibilityRole={isTappable ? 'button' : undefined}
      onPress={isTappable ? onPress : undefined}
      disabled={!isTappable}
      style={({ pressed }) => [styles.row, pressed && isTappable && styles.rowPressed]}
    >
      <View style={styles.rowIcon}>
        <Ionicons name={icon} size={18} color={colors.primary} />
      </View>
      <View style={styles.rowText}>
        <Text style={styles.rowLabel} numberOfLines={1}>
          {label}
        </Text>
        {value ? (
          <Text style={styles.rowValue} numberOfLines={2}>
            {value}
          </Text>
        ) : null}
      </View>
      <View style={styles.rowRight}>
        {right}
        {isTappable ? (
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        ) : null}
      </View>
    </Pressable>
  );
};

export const ListDivider = () => <View style={styles.divider} />;

const ICON_SIZE = 32;

const styles = StyleSheet.create({
  section: {
    gap: spacing.sm,
  },
  sectionLabel: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    fontWeight: '600',
    paddingHorizontal: spacing.xs,
  },
  sectionCard: {
    backgroundColor: colors.background,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
  },
  rowPressed: {
    backgroundColor: colors.surface,
  },
  rowIcon: {
    width: ICON_SIZE,
    height: ICON_SIZE,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowLabel: {
    ...typography.bodyStrong,
    color: colors.text,
  },
  rowValue: {
    ...typography.caption,
    color: colors.textMuted,
    lineHeight: 18,
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginLeft: spacing.md + ICON_SIZE + spacing.md,
  },
});
