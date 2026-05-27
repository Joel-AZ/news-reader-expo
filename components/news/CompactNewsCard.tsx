import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Avatar from '@/components/common/Avatar';
import { CATEGORY_COLORS, getCategoryId } from '@/constants/categories';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { formatDate } from '@/helpers/dates';
import { calculateReadTime } from '@/helpers/text';
import { useUserById } from '@/hooks/useUserById';
import type { News } from '@/models/news';
import { useT } from '@/stores/locale';
import { FavoriteButton } from './FavoriteButton';

type Props = {
  news: News;
  onPress?: () => void;
};

const CompactNewsCard = ({ news, onPress }: Props) => {
  const t = useT();
  const author = useUserById(news.userId);
  const minutes = calculateReadTime(news.content);
  const date = formatDate(news.publishedAt);
  const readTime = t('common.minRead', { value: minutes });
  const authorName = author ? `${author.firstname} ${author.lastname}`.trim() : null;
  const categoryColor = CATEGORY_COLORS[getCategoryId(news.id)];
  const metaText = [date, readTime].filter(Boolean).join(' · ');

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.imageWrap}>
        <Image
          source={news.thumbnail ?? news.image}
          style={styles.image}
          contentFit="cover"
          transition={200}
        />
        <View style={[styles.categoryDot, { backgroundColor: categoryColor }]} />
      </View>
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {news.title}
        </Text>
        {news.content ? (
          <Text style={styles.excerpt} numberOfLines={2}>
            {news.content}
          </Text>
        ) : null}
        <View style={styles.metaRow}>
          {authorName ? (
            <>
              <Avatar name={authorName} size={18} />
              <Text style={styles.metaStrong} numberOfLines={1}>
                {authorName}
              </Text>
              <Text style={styles.metaSeparator}>·</Text>
            </>
          ) : null}
          <Text style={styles.meta} numberOfLines={1}>
            {metaText}
          </Text>
        </View>
      </View>
      <View style={styles.actions}>
        <View style={styles.bookmarkWrap}>
          <FavoriteButton id={news.id} size="sm" />
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
      </View>
    </Pressable>
  );
};

export default memo(CompactNewsCard);

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.sm,
    gap: spacing.md,
  },
  pressed: {
    opacity: 0.94,
    transform: [{ scale: 0.995 }],
  },
  imageWrap: {
    position: 'relative',
  },
  image: {
    width: 88,
    height: 88,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  categoryDot: {
    position: 'absolute',
    top: 6,
    left: 6,
    width: 10,
    height: 10,
    borderRadius: radius.pill,
    borderWidth: 2,
    borderColor: colors.background,
  },
  content: {
    flex: 1,
    gap: spacing.xs,
    paddingVertical: spacing.xs,
  },
  title: {
    ...typography.bodyStrong,
    color: colors.text,
    lineHeight: 20,
  },
  excerpt: {
    ...typography.caption,
    color: colors.textMuted,
    lineHeight: 18,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  metaStrong: {
    ...typography.caption,
    color: colors.text,
    fontWeight: '600',
  },
  metaSeparator: {
    ...typography.caption,
    color: colors.textMuted,
  },
  meta: {
    ...typography.caption,
    color: colors.textMuted,
    flexShrink: 1,
  },
  actions: {
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
    gap: spacing.md,
  },
  bookmarkWrap: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
