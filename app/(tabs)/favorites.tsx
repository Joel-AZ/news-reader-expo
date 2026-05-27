import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useCallback, useMemo } from 'react';
import { FlatList, Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import NewsListItem from '@/components/news/NewsListItem';
import { colors, spacing, typography } from '@/constants/theme';
import { useHydratedFetch } from '@/hooks/useHydratedFetch';
import type { News } from '@/models/news';
import { useFavoritesStore } from '@/stores/favorites';
import { useT } from '@/stores/locale';
import { useNewsStore } from '@/stores/news';
import { useUsersStore } from '@/stores/users';

const FavoritesScreen = () => {
  const t = useT();
  const ids = useFavoritesStore((s) => s.ids);
  const items = useNewsStore((s) => s.items);
  const fetchUsers = useUsersStore((s) => s.fetch);
  const usersHydrated = useUsersStore((s) => s.hasHydrated);

  useHydratedFetch(usersHydrated, fetchUsers);

  const favorites = useMemo(() => {
    const idSet = new Set(ids);
    return items.filter((item) => idSet.has(item.id));
  }, [ids, items]);

  const openDetail = useCallback((id: number) => router.push(`/news/${id}`), []);
  const keyExtractor = useCallback((item: News) => String(item.id), []);
  const renderItem = useCallback(
    ({ item, index }: { item: News; index: number }) => (
      <NewsListItem news={item} index={index} onOpen={openDetail} />
    ),
    [openDetail],
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('favorites.title')}</Text>
        <Text style={styles.subtitle}>
          {t('favorites.subtitle', { value: favorites.length })}
        </Text>
      </View>

      <FlatList
        data={favorites}
        keyExtractor={keyExtractor}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={Separator}
        initialNumToRender={8}
        maxToRenderPerBatch={6}
        windowSize={7}
        removeClippedSubviews={Platform.OS === 'android'}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="bookmark-outline" size={36} color={colors.textMuted} />
            <Text style={styles.emptyTitle}>{t('favorites.empty')}</Text>
            <Text style={styles.emptyHint}>{t('favorites.emptyHint')}</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
};

export default FavoritesScreen;

const Separator = () => <View style={styles.separator} />;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.pageBackground,
  },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
    gap: spacing.xs,
  },
  title: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.text,
  },
  subtitle: {
    ...typography.body,
    color: colors.textMuted,
  },
  list: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
    flexGrow: 1,
  },
  separator: {
    height: spacing.sm,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
  },
  emptyTitle: {
    ...typography.bodyStrong,
    color: colors.text,
    textAlign: 'center',
  },
  emptyHint: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
