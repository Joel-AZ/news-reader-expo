import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, shadows, spacing, typography } from '@/constants/theme';
import { formatDate } from '@/helpers/dates';
import { calculateReadTime } from '@/helpers/text';
import { useUserById } from '@/hooks/useUserById';
import type { News } from '@/models/news';
import { useT } from '@/stores/locale';
import { FavoriteButton } from './FavoriteButton';

type Props = {
  news: News;
  categoryLabel: string;
  categoryColor?: string;
  onPress?: () => void;
};

const FeaturedCard = ({ news, categoryLabel, categoryColor, onPress }: Props) => {
  const t = useT();
  const author = useUserById(news.userId);
  const minutes = calculateReadTime(news.content);
  const date = formatDate(news.publishedAt);
  const readTime = t('common.minRead', { value: minutes });
  const authorName = author ? `${author.firstname} ${author.lastname}`.trim() : null;
  const metaParts = [authorName, date, readTime].filter(Boolean);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.imageWrap}>
        {news.image ? (
          <Image
            source={news.image}
            style={styles.image}
            contentFit="cover"
            transition={300}
          />
        ) : null}
        <View style={styles.bookmarkOverlay}>
          <FavoriteButton id={news.id} />
        </View>
      </View>
      <View style={styles.body}>
        <View
          style={[
            styles.categoryBadge,
            categoryColor ? { backgroundColor: categoryColor } : null,
          ]}
        >
          <Text style={styles.categoryText}>{categoryLabel}</Text>
        </View>
        <Text style={styles.title} numberOfLines={3}>
          {news.title}
        </Text>
        {news.content ? (
          <Text style={styles.excerpt} numberOfLines={3}>
            {news.content}
          </Text>
        ) : null}
        {metaParts.length > 0 ? (
          <Text style={styles.meta}>{metaParts.join('  •  ')}</Text>
        ) : null}
      </View>
    </Pressable>
  );
};

export default FeaturedCard;

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.card,
    ...shadows.card,
  },
  pressed: {
    transform: [{ scale: 0.995 }],
  },
  imageWrap: {
    position: 'relative',
    aspectRatio: 16 / 10,
    backgroundColor: colors.surface,
  },
  image: {
    ...StyleSheet.absoluteFillObject,
  },
  bookmarkOverlay: {
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
  },
  body: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primary,
    paddingVertical: 4,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
  },
  categoryText: {
    ...typography.caption,
    color: colors.background,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  title: {
    ...typography.heading,
    color: colors.text,
    fontWeight: '800',
    lineHeight: 26,
    fontSize: 22,
  },
  excerpt: {
    ...typography.body,
    color: colors.textMuted,
    lineHeight: 22,
  },
  meta: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
});
