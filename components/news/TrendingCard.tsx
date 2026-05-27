import { Image } from 'expo-image';
import { memo, useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CATEGORY_COLORS, getCategoryId } from '@/constants/categories';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { formatDate } from '@/helpers/dates';
import type { News } from '@/models/news';

type Props = {
  news: News;
  categoryLabel: string;
  onOpen: (id: number) => void;
};

const TrendingCard = ({ news, categoryLabel, onOpen }: Props) => {
  const categoryColor = CATEGORY_COLORS[getCategoryId(news.id)];
  const onPress = useCallback(() => onOpen(news.id), [news.id, onOpen]);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <Image
        source={news.thumbnail ?? news.image}
        style={styles.image}
        contentFit="cover"
        transition={250}
      />
      <View style={styles.scrim} />
      <View style={styles.body}>
        <View style={[styles.badge, { backgroundColor: categoryColor }]}>
          <Text style={styles.badgeText}>{categoryLabel}</Text>
        </View>
        <Text style={styles.title} numberOfLines={2}>
          {news.title}
        </Text>
        {news.publishedAt ? (
          <Text style={styles.meta}>{formatDate(news.publishedAt)}</Text>
        ) : null}
      </View>
    </Pressable>
  );
};

export default memo(TrendingCard);

const CARD_WIDTH = 260;
const CARD_HEIGHT = 180;

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.text,
  },
  pressed: {
    opacity: 0.95,
    transform: [{ scale: 0.99 }],
  },
  image: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.surface,
  },
  scrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
  },
  body: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: spacing.md,
    gap: spacing.xs,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  badgeText: {
    ...typography.caption,
    color: colors.background,
    fontWeight: '700',
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  title: {
    ...typography.bodyStrong,
    color: colors.background,
    fontWeight: '700',
    lineHeight: 20,
  },
  meta: {
    ...typography.caption,
    color: 'rgba(255, 255, 255, 0.85)',
  },
});
