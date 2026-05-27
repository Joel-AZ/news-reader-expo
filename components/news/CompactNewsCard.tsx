import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { memo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { formatDate } from '@/helpers/dates';
import { calculateReadTime } from '@/helpers/text';
import type { News } from '@/models/news';
import { useT } from '@/stores/locale';
import { FavoriteButton } from './FavoriteButton';

type Props = {
  news: News;
  onPress?: () => void;
};

const CompactNewsCard = ({ news, onPress }: Props) => {
  const t = useT();
  const minutes = calculateReadTime(news.content);
  const date = formatDate(news.publishedAt);
  const readTime = t('common.minRead', { value: minutes });
  const metaParts = [date, readTime].filter(Boolean);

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
        transition={200}
      />
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {news.title}
        </Text>
        {news.content ? (
          <Text style={styles.excerpt} numberOfLines={2}>
            {news.content}
          </Text>
        ) : null}
        {metaParts.length > 0 ? (
          <Text style={styles.meta}>{metaParts.join('  •  ')}</Text>
        ) : null}
      </View>
      <View style={styles.actions}>
        <View style={styles.bookmarkWrap}>
          <FavoriteButton id={news.id} size="sm" />
        </View>
        <Ionicons
          name="chevron-forward"
          size={18}
          color={colors.textMuted}
        />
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
  image: {
    width: 88,
    height: 88,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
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
  meta: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.xs,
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
