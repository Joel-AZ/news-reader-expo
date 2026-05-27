import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, shadows, spacing, typography } from '@/constants/theme';
import { formatDate } from '@/helpers/dates';
import type { News } from '@/models/news';
import { FavoriteButton } from './FavoriteButton';

type Props = {
  news: News;
  onPress?: () => void;
};

export function NewsCard({ news, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      {news.image ? (
        <View style={styles.imageWrap}>
          <Image
            source={news.image}
            style={styles.image}
            contentFit="cover"
            transition={200}
          />
          <View style={styles.favoriteOverlay}>
            <FavoriteButton id={news.id} />
          </View>
          {news.category ? (
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{news.category}</Text>
            </View>
          ) : null}
        </View>
      ) : null}
      <View style={styles.body}>
        <Text style={styles.title} numberOfLines={2}>
          {news.title}
        </Text>
        <Text style={styles.excerpt} numberOfLines={3}>
          {news.content}
        </Text>
        {news.publishedAt ? (
          <Text style={styles.meta}>{formatDate(news.publishedAt)}</Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    overflow: 'hidden',
    ...shadows.card,
  },
  pressed: {
    opacity: 0.94,
    transform: [{ scale: 0.99 }],
  },
  imageWrap: {
    position: 'relative',
  },
  image: {
    width: '100%',
    aspectRatio: 16 / 9,
    backgroundColor: colors.surface,
  },
  favoriteOverlay: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.sm,
  },
  categoryBadge: {
    position: 'absolute',
    bottom: spacing.sm,
    left: spacing.sm,
    backgroundColor: 'rgba(15, 23, 42, 0.78)',
    paddingVertical: 4,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
  },
  categoryText: {
    ...typography.caption,
    color: colors.background,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  body: {
    padding: spacing.md,
    gap: spacing.xs,
  },
  title: {
    ...typography.heading,
    color: colors.text,
  },
  excerpt: {
    ...typography.body,
    color: colors.textMuted,
  },
  meta: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
});
