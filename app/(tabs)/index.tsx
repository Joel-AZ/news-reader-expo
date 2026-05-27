import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import SearchBar from '@/components/common/SearchBar';
import CategoryChips, {
  type CategoryOption,
} from '@/components/common/CategoryChips';
import FeaturedCard from '@/components/news/FeaturedCard';
import NewsListItem from '@/components/news/NewsListItem';
import {
  CATEGORY_ICONS,
  CATEGORY_IDS,
  getCategoryId,
  type CategoryId,
} from '@/constants/categories';
import { colors, radius, spacing, typography } from '@/constants/theme';
import type { News } from '@/models/news';
import { useAuthStore } from '@/stores/auth';
import { useFavoritesStore } from '@/stores/favorites';
import { useT } from '@/stores/locale';
import { useNewsStore } from '@/stores/news';

const HomeScreen = () => {
  const t = useT();
  const user = useAuthStore((s) => s.user);
  const favoritesCount = useFavoritesStore((s) => s.ids.length);

  const items = useNewsStore((s) => s.items);
  const status = useNewsStore((s) => s.status);
  const fetchNews = useNewsStore((s) => s.fetch);
  const hasHydrated = useNewsStore((s) => s.hasHydrated);

  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState<CategoryId | null>(null);

  useEffect(() => {
    if (!hasHydrated) return;
    fetchNews();
  }, [hasHydrated, fetchNews]);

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
  const rest = featured ? filtered.slice(1) : filtered;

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
            featuredCategoryLabel={featured ? t(`categories.${getCategoryId(featured.id)}`) : ''}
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
            loadingLabel={t('common.loading')}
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
  featuredCategoryLabel: string;
  onOpenDetail: (id: number) => void;
  onOpenFavorites: () => void;
  hasRest: boolean;
  t: (key: string, params?: Record<string, unknown>) => string;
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
  featuredCategoryLabel,
  onOpenDetail,
  onOpenFavorites,
  hasRest,
  t,
}: HeaderProps) => {
  return (
    <View style={styles.header}>
      <View style={styles.topRow}>
        <Text style={styles.greeting}>
          {t('home.greeting', { name: name ?? '' })}
        </Text>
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

      <View style={styles.titleBlock}>
        <Text style={styles.title}>{t('home.title')}</Text>
        <Text style={styles.subtitleCount}>{t('home.count', { value: count })}</Text>
      </View>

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

      {featured ? (
        <FeaturedCard
          news={featured}
          categoryLabel={featuredCategoryLabel}
          onPress={() => onOpenDetail(featured.id)}
        />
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
  loadingLabel: string;
  errorLabel: string;
  emptyLabel: string;
  noResultsLabel: string;
  initialLoading: boolean;
};

const EmptyState = ({
  status,
  query,
  categoryId,
  loadingLabel,
  errorLabel,
  emptyLabel,
  noResultsLabel,
  initialLoading,
}: EmptyStateProps) => {
  if (initialLoading) {
    return (
      <View style={styles.empty}>
        <ActivityIndicator color={colors.primary} />
        <Text style={styles.emptyText}>{loadingLabel}</Text>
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
        <Text style={styles.emptyText}>{query.trim() ? noResultsLabel : emptyLabel}</Text>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  greeting: {
    ...typography.heading,
    color: colors.text,
    flex: 1,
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
  titleBlock: {
    gap: spacing.xs,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: colors.text,
  },
  subtitleCount: {
    ...typography.body,
    color: colors.textMuted,
  },
  sectionTitle: {
    ...typography.heading,
    color: colors.text,
    marginTop: spacing.xs,
  },
  separator: {
    height: spacing.sm,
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
