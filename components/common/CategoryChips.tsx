import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '@/constants/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

export type CategoryOption = {
  id: string;
  label: string;
  icon?: IconName;
};

type Props = {
  options: CategoryOption[];
  selected: string | null;
  onSelect: (id: string | null) => void;
  allOption?: CategoryOption;
};

const CategoryChips = ({ options, selected, onSelect, allOption }: Props) => {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {allOption ? (
        <Chip
          label={allOption.label}
          icon={allOption.icon}
          active={selected === null}
          onPress={() => onSelect(null)}
        />
      ) : null}
      {options.map((option) => (
        <Chip
          key={option.id}
          label={option.label}
          icon={option.icon}
          active={selected === option.id}
          onPress={() => onSelect(option.id)}
        />
      ))}
    </ScrollView>
  );
};

type ChipProps = {
  label: string;
  icon?: IconName;
  active: boolean;
  onPress: () => void;
};

const Chip = ({ label, icon, active, onPress }: ChipProps) => (
  <Pressable
    accessibilityRole="button"
    accessibilityState={{ selected: active }}
    onPress={onPress}
    style={({ pressed }) => [
      styles.chip,
      active && styles.chipActive,
      pressed && !active && styles.chipPressed,
    ]}
  >
    <View style={styles.inner}>
      {icon ? (
        <Ionicons
          name={icon}
          size={16}
          color={active ? colors.background : colors.text}
        />
      ) : null}
      <Text style={[styles.chipLabel, active && styles.chipLabelActive]}>
        {label}
      </Text>
    </View>
  </Pressable>
);

export default CategoryChips;

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingVertical: spacing.xs,
  },
  chip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipPressed: {
    backgroundColor: colors.surface,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  chipLabel: {
    ...typography.caption,
    color: colors.text,
    fontWeight: '600',
  },
  chipLabelActive: {
    color: colors.background,
  },
});
