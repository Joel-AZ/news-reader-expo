import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  Dimensions,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { newsApi } from '@/api/news';
import Avatar from '@/components/common/Avatar';
import CommentsSection from '@/components/news/CommentsSection';
import { FavoriteButton } from '@/components/news/FavoriteButton';
import { colors, radius, shadows, spacing, typography } from '@/constants/theme';
import { formatDate } from '@/helpers/dates';
import { useUserById } from '@/hooks/useUserById';
import type { News } from '@/models/news';
import { useT } from '@/stores/locale';
import { useNewsStore } from '@/stores/news';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const HERO_HEIGHT = Math.round(SCREEN_WIDTH * 0.72);
const CONTENT_OVERLAP = 28;

const NewsDetail = () => {
  const t = useT();
  const params = useLocalSearchParams<{ id: string }>();
  const newsId = Number(params.id);

  const cached = useNewsStore((s) => s.items.find((n) => n.id === newsId)) ?? null;
  const [item, setItem] = useState<News | null>(cached);
  const [loading, setLoading] = useState(!cached);
  const [error, setError] = useState(false);

  const author = useUserById(item?.userId);

  const scrollY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (item) return;
    if (Number.isNaN(newsId)) {
      setError(true);
      setLoading(false);
      return;
    }
    setLoading(true);
    newsApi
      .byId(newsId)
      .then((fetched) => setItem(fetched))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [item, newsId]);

  const heroScale = scrollY.interpolate({
    inputRange: [-HERO_HEIGHT, 0],
    outputRange: [2, 1],
    extrapolate: 'clamp',
  });

  const heroTranslateY = scrollY.interpolate({
    inputRange: [0, HERO_HEIGHT],
    outputRange: [0, -HERO_HEIGHT / 2],
    extrapolate: 'clamp',
  });

  const heroOpacity = scrollY.interpolate({
    inputRange: [0, HERO_HEIGHT * 0.7, HERO_HEIGHT],
    outputRange: [1, 0.7, 0.3],
    extrapolate: 'clamp',
  });

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/');
    }
  };

  if (error || !item) {
    return (
      <SafeAreaView style={styles.center} edges={['top', 'bottom']}>
        <Ionicons name="alert-circle-outline" size={36} color={colors.textMuted} />
        <Text style={styles.notFound}>{t('detail.notFound')}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={goBack}
          style={({ pressed }) => [styles.backLink, pressed && styles.backLinkPressed]}
        >
          <Text style={styles.backLinkText}>{t('detail.back')}</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.root}>
      <Animated.View
        style={[
          styles.heroLayer,
          {
            transform: [{ translateY: heroTranslateY }, { scale: heroScale }],
            opacity: heroOpacity,
          },
        ]}
      >
        {item.image ? (
          <Image source={item.image} style={styles.hero} contentFit="cover" />
        ) : null}
        <View style={styles.heroScrim} />
      </Animated.View>

      <Animated.ScrollView
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true },
        )}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scroll, { paddingTop: HERO_HEIGHT - CONTENT_OVERLAP }]}
      >
        <View style={styles.body}>
          {item.category ? (
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{item.category}</Text>
            </View>
          ) : null}

          <Text style={styles.title}>{item.title}</Text>

          {author ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push(`/users/${author.id}`)}
              style={({ pressed }) => [styles.authorRow, pressed && styles.authorPressed]}
            >
              <Avatar name={`${author.firstname} ${author.lastname}`} size={36} />
              <View style={styles.authorText}>
                <Text style={styles.authorName} numberOfLines={1}>
                  {`${author.firstname} ${author.lastname}`}
                </Text>
                <Text style={styles.authorUsername} numberOfLines={1}>
                  @{author.login.username}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </Pressable>
          ) : null}

          {item.publishedAt ? (
            <View style={styles.metaRow}>
              <Ionicons name="time-outline" size={16} color={colors.textMuted} />
              <Text style={styles.meta}>
                {t('detail.publishedOn', { date: formatDate(item.publishedAt) })}
              </Text>
            </View>
          ) : null}

          <Text style={styles.content}>{item.content}</Text>

          <CommentsSection postId={item.id} />
        </View>
      </Animated.ScrollView>

      <SafeAreaView
        edges={['top']}
        style={styles.topOverlay}
        pointerEvents="box-none"
      >
        <View style={styles.topActions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('detail.back')}
            hitSlop={12}
            onPress={goBack}
            style={({ pressed }) => [styles.iconButton, pressed && styles.iconPressed]}
          >
            <Ionicons name="chevron-back" size={22} color={colors.text} />
          </Pressable>
          <View style={styles.iconButton}>
            <FavoriteButton id={item.id} size="sm" />
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
};

export default NewsDetail;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.pageBackground,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.pageBackground,
  },
  notFound: {
    ...typography.body,
    color: colors.text,
    textAlign: 'center',
  },
  backLink: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.background,
  },
  backLinkPressed: {
    backgroundColor: colors.surface,
  },
  backLinkText: {
    ...typography.bodyStrong,
    color: colors.primary,
  },
  heroLayer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: HERO_HEIGHT,
    backgroundColor: colors.text,
  },
  hero: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.surface,
  },
  heroScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.18)',
  },
  scroll: {
    paddingBottom: spacing.xxl,
  },
  body: {
    backgroundColor: colors.background,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.md,
    ...shadows.card,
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
    ...typography.title,
    color: colors.text,
    lineHeight: 34,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  authorPressed: {
    opacity: 0.9,
  },
  authorText: {
    flex: 1,
    gap: 2,
  },
  authorName: {
    ...typography.bodyStrong,
    color: colors.text,
  },
  authorUsername: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  meta: {
    ...typography.caption,
    color: colors.textMuted,
  },
  content: {
    ...typography.body,
    color: colors.text,
    lineHeight: 24,
    marginTop: spacing.sm,
  },
  topOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPressed: {
    backgroundColor: colors.surface,
  },
});
