import type { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';

type IconName = ComponentProps<typeof Ionicons>['name'];

export const CATEGORY_IDS = ['technology', 'sports', 'business', 'health'] as const;
export type CategoryId = (typeof CATEGORY_IDS)[number];

export const CATEGORY_ICONS: Record<CategoryId, IconName> = {
  technology: 'desktop-outline',
  sports: 'medal-outline',
  business: 'bar-chart-outline',
  health: 'pulse-outline',
};

export const CATEGORY_COLORS: Record<CategoryId, string> = {
  technology: '#2563EB',
  sports: '#16A34A',
  business: '#D97706',
  health: '#DB2777',
};

export const getCategoryId = (newsId: number): CategoryId => {
  const index = ((newsId % CATEGORY_IDS.length) + CATEGORY_IDS.length) % CATEGORY_IDS.length;
  return CATEGORY_IDS[index];
};
