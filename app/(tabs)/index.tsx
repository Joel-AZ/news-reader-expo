import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import SearchBar from '@/components/common/SearchBar';
import CategoryChips, {
  type CategoryOption,
} from '@/components/common/CategoryChips';
import AnimatedCard from '@/components/news/AnimatedCard';
import FeaturedCard from '@/components/news/FeaturedCard';
import NewsCardSkeleton from '@/components/news/NewsCardSkeleton';
import NewsListItem from '@/components/news/NewsListItem';
import TrendingCard from '@/components/news/TrendingCard';
import {
  CATEGORY_COLORS,
  CATEGORY_ICONS,
  CATEGORY_IDS,
  getCategoryId,
  type CategoryId,
} from '@/constants/categories';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { getTimeOfDay } from '@/helpers/dates';
import { useHydratedFetch } from '@/hooks/useHydratedFetch';
import type { News } from '@/models/news';
import { useAuthStore } from '@/stores/auth';
import { useFavoritesStore } from '@/stores/favorites';
import { useT, type Translate } from '@/stores/locale';
import { useNewsStore } from '@/stores/news';
import { useUsersStore } from '@/stores/users';

const HomeScreen = () => {
  const t = useT();
  const user = useAuthStore((s) => s.user);
  const favoritesCount = useFavoritesStore((s) => s.ids.length);

  const items = useNewsStore((s) => s.items);
  const status = useNewsStore((s) => s.status);
  const fetchNews = useNewsStore((s) => s.fetch);
  const hasHydrated = useNewsStore((s) => s.hasHydrated);

  const fetchUsers = useUsersStore((s) => s.fetch);
  const usersHydrated = useUsersStore((s) => s.hasHydrated);

  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState<CategoryId | null>(null);

  useHydratedFetch(hasHydrated, fetchNews);
  useHydratedFetch(usersHydrated, fetchUsers);

  const categoryOptions = useMemo<CategoryOption[]>(
    () =>
      CATEGORY_IDS.map((id) => ({
        id,
        label: t(`categories.${id}`),
        icon: CATEGORY_ICONS[id],
      })),
    [t],
  );

  const filtered = useMemo(() => {
    let list = items;
    if (categoryId) {
      list = list.filter((item) => getCategoryId(item.id) === categoryId);
    }
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.content.toLowerCase().includes(q),
      );
    }
    return list;
  }, [items, categoryId, query]);

  const showFeatured = !query.trim() && filtered.length > 0;
  const featured = showFeatured ? filtered[0] : null;
  const trending = showFeatured ? filtered.slice(1, 6) : [];
  const rest = showFeatured ? filtered.slice(1 + trending.length) : filtered;

  const isInitialLoading = status === 'loading' && items.length === 0;
  const isRefreshing = status === 'loading' && items.length > 0;

  const openDetail = useCallback((id: number) => router.push(`/news/${id}`), []);
  const openFavorites = useCallback(() => router.push('/favorites'), []);
  const onRefresh = useCallback(() => fetchNews(true), [fetchNews]);

  const keyExtractor = useCallback((item: News) => String(item.id), []);
  const renderItem = useCallback(
    ({ item, index }: { item: News; index: number }) => (
      <NewsListItem news={item} index={index} onOpen={openDetail} />
    ),
    [openDetail],
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={rest}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={Separator}
        initialNumToRender={8}
        maxToRenderPerBatch={6}
        windowSize={7}
        removeClippedSubviews={Platform.OS === 'android'}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
        }
        ListHeaderComponent={
          <Header
            name={user?.name}
            count={items.length}
            favoritesCount={favoritesCount}
            query={query}
            onQueryChange={setQuery}
            categoryId={categoryId}
            onCategoryChange={setCategoryId}
            categoryOptions={categoryOptions}
            allCategoriesLabel={t('home.allCategories')}
            featured={featured}
            trending={trending}
            onOpenDetail={openDetail}
            onOpenFavorites={openFavorites}
            hasRest={rest.length > 0}
            t={t}
          />
        }
        ListEmptyComponent={
          <EmptyState
            status={status}
            query={query}
            categoryId={categoryId}
            errorLabel={t('common.errorFetch')}
            emptyLabel={t('home.empty')}
            noResultsLabel={t('home.noResults', { query })}
            initialLoading={isInitialLoading}
          />
        }
      />
    </SafeAreaView>
  );
};

export default HomeScreen;

type HeaderProps = {
  name?: string;
  count: number;
  favoritesCount: number;
  query: string;
  onQueryChange: (value: string) => void;
  categoryId: CategoryId | null;
  onCategoryChange: (id: CategoryId | null) => void;
  categoryOptions: CategoryOption[];
  allCategoriesLabel: string;
  featured: News | null;
  trending: News[];
  onOpenDetail: (id: number) => void;
  onOpenFavorites: () => void;
  hasRest: boolean;
  t: Translate;
};

const Header = ({
  name,
  count,
  favoritesCount,
  query,
  onQueryChange,
  categoryId,
  onCategoryChange,
  categoryOptions,
  allCategoriesLabel,
  featured,
  trending,
  onOpenDetail,
  onOpenFavorites,
  hasRest,
  t,
}: HeaderProps) => {
  const timeOfDay = getTimeOfDay();
  const greetingKey =
    timeOfDay === 'morning'
      ? 'home.greetingMorning'
      : timeOfDay === 'afternoon'
        ? 'home.greetingAfternoon'
        : 'home.greetingEvening';

  const featuredCategoryId = featured ? getCategoryId(featured.id) : null;

  return (
    <View style={styles.header}>
      <View style={styles.topRow}>
        <View style={styles.greetingBlock}>
          <Text style={styles.greeting}>
            {t(greetingKey, { name: name ?? '' })}
          </Text>
          <View style={styles.statsRow}>
            <View style={styles.statPill}>
              <Ionicons name="newspaper-outline" size={13} color={colors.primary} />
              <Text style={styles.statPillText}>
                {t('home.statsStories', { value: count })}
              </Text>
            </View>
            <View style={styles.statPill}>
              <Ionicons name="heart" size={13} color={colors.danger} />
              <Text style={styles.statPillText}>
                {t('home.statsSaved', { value: favoritesCount })}
              </Text>
            </View>
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('favorites.title')}
          hitSlop={8}
          onPress={onOpenFavorites}
          style={({ pressed }) => [styles.action, pressed && styles.actionPressed]}
        >
          <Ionicons name="heart-outline" size={20} color={colors.text} />
          {favoritesCount > 0 ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{favoritesCount}</Text>
            </View>
          ) : null}
        </Pressable>
      </View>

      <Text style={styles.title}>{t('home.title')}</Text>

      <SearchBar
        value={query}
        onChange={onQueryChange}
        placeholder={t('home.searchPlaceholder')}
        onFilterPress={() => {}}
      />

      <CategoryChips
        options={categoryOptions}
        selected={categoryId}
        onSelect={(id) => onCategoryChange(id as CategoryId | null)}
        allOption={{ id: 'all', label: allCategoriesLabel }}
      />

      {featured && featuredCategoryId ? (
        <AnimatedCard key={`featured-${featured.id}`} index={0}>
          <FeaturedCard
            news={featured}
            categoryLabel={t(`categories.${featuredCategoryId}`)}
            categoryColor={CATEGORY_COLORS[featuredCategoryId]}
            onPress={() => onOpenDetail(featured.id)}
          />
        </AnimatedCard>
      ) : null}

      {trending.length > 0 ? (
        <View style={styles.trendingSection}>
          <Text style={styles.sectionTitle}>{t('home.trending')}</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.trendingScroll}
          >
            {trending.map((item, idx) => (
              <AnimatedCard key={item.id} index={idx + 1}>
                <TrendingCard
                  news={item}
                  categoryLabel={t(`categories.${getCategoryId(item.id)}`)}
                  onOpen={onOpenDetail}
                />
              </AnimatedCard>
            ))}
          </ScrollView>
        </View>
      ) : null}

      {featured && hasRest ? (
        <Text style={styles.sectionTitle}>{t('home.allNews')}</Text>
      ) : null}
    </View>
  );
};

const Separator = () => <View style={styles.separator} />;

type EmptyStateProps = {
  status: 'idle' | 'loading' | 'success' | 'error';
  query: string;
  categoryId: CategoryId | null;
  errorLabel: string;
  emptyLabel: string;
  noResultsLabel: string;
  initialLoading: boolean;
};

const EmptyState = ({
  status,
  query,
  categoryId,
  errorLabel,
  emptyLabel,
  noResultsLabel,
  initialLoading,
}: EmptyStateProps) => {
  if (initialLoading) {
    return (
      <View style={styles.skeletonList}>
        <NewsCardSkeleton variant="featured" />
        <NewsCardSkeleton variant="compact" />
        <NewsCardSkeleton variant="compact" />
        <NewsCardSkeleton variant="compact" />
      </View>
    );
  }
  if (status === 'error') {
    return (
      <View style={styles.empty}>
        <Ionicons name="cloud-offline-outline" size={32} color={colors.textMuted} />
        <Text style={styles.emptyText}>{errorLabel}</Text>
      </View>
    );
  }
  if (query.trim() || categoryId) {
    return (
      <View style={styles.empty}>
        <Ionicons name="search-outline" size={32} color={colors.textMuted} />
        <Text style={styles.emptyText}>
          {query.trim() ? noResultsLabel : emptyLabel}
        </Text>
      </View>
    );
  }
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyText}>{emptyLabel}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.pageBackground,
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    flexGrow: 1,
  },
  header: {
    gap: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  greetingBlock: {
    flex: 1,
    gap: spacing.sm,
  },
  greeting: {
    ...typography.heading,
    color: colors.text,
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  statPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    backgroundColor: colors.background,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statPillText: {
    ...typography.caption,
    color: colors.text,
    fontWeight: '600',
  },
  action: {
    width: 42,
    height: 42,
    borderRadius: radius.pill,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionPressed: {
    backgroundColor: colors.surface,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.pageBackground,
  },
  badgeText: {
    color: colors.background,
    fontSize: 10,
    fontWeight: '700',
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: colors.text,
  },
  trendingSection: {
    gap: spacing.sm,
  },
  trendingScroll: {
    gap: spacing.sm,
    paddingRight: spacing.lg,
  },
  sectionTitle: {
    ...typography.heading,
    color: colors.text,
    marginTop: spacing.xs,
  },
  separator: {
    height: spacing.sm,
  },
  skeletonList: {
    gap: spacing.sm,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xxl,
  },
  emptyText: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
