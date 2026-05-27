import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { memo, useCallback, useEffect, useMemo, useState } from 'react';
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
import Avatar from '@/components/common/Avatar';
import SearchBar from '@/components/common/SearchBar';
import AnimatedCard from '@/components/news/AnimatedCard';
import { colors, radius, spacing, typography } from '@/constants/theme';
import type { ApiUser } from '@/models/user';
import { useT } from '@/stores/locale';
import { useUsersStore } from '@/stores/users';

const UsersScreen = () => {
  const t = useT();
  const items = useUsersStore((s) => s.items);
  const status = useUsersStore((s) => s.status);
  const fetch = useUsersStore((s) => s.fetch);
  const hasHydrated = useUsersStore((s) => s.hasHydrated);

  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!hasHydrated) return;
    fetch();
  }, [hasHydrated, fetch]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((u) => {
      const full = `${u.firstname} ${u.lastname}`.toLowerCase();
      return (
        full.includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.login.username.toLowerCase().includes(q)
      );
    });
  }, [items, query]);

  const isInitialLoading = status === 'loading' && items.length === 0;
  const isRefreshing = status === 'loading' && items.length > 0;

  const openDetail = useCallback((id: number) => router.push(`/users/${id}`), []);
  const onRefresh = useCallback(() => fetch(true), [fetch]);
  const keyExtractor = useCallback((item: ApiUser) => String(item.id), []);
  const renderItem = useCallback(
    ({ item, index }: { item: ApiUser; index: number }) => (
      <UserListItem user={item} index={index} onOpen={openDetail} />
    ),
    [openDetail],
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <FlatList
        data={filtered}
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
          <View style={styles.header}>
            <Text style={styles.title}>{t('users.title')}</Text>
            <Text style={styles.subtitle}>
              {t('users.count', { value: items.length })}
            </Text>
            <SearchBar
              value={query}
              onChange={setQuery}
              placeholder={t('users.searchPlaceholder')}
              onFilterPress={() => {}}
            />
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            initialLoading={isInitialLoading}
            isError={status === 'error'}
            query={query}
            loadingLabel={t('common.loading')}
            errorLabel={t('common.errorFetch')}
            emptyLabel={t('users.empty')}
            noResultsLabel={t('users.noResults', { query })}
          />
        }
      />
    </SafeAreaView>
  );
};

export default UsersScreen;

type UserListItemProps = {
  user: ApiUser;
  index: number;
  onOpen: (id: number) => void;
};

const UserListItem = memo(({ user, index, onOpen }: UserListItemProps) => {
  const fullName = `${user.firstname} ${user.lastname}`.trim();
  const onPress = useCallback(() => onOpen(user.id), [user.id, onOpen]);
  return (
    <AnimatedCard index={index}>
      <Pressable
        accessibilityRole="button"
        onPress={onPress}
        style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
      >
        <Avatar name={fullName} size={48} />
        <View style={styles.rowContent}>
          <Text style={styles.rowName} numberOfLines={1}>
            {fullName}
          </Text>
          <Text style={styles.rowMeta} numberOfLines={1}>
            @{user.login.username}
          </Text>
          <Text style={styles.rowMeta} numberOfLines={1}>
            {user.email}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
      </Pressable>
    </AnimatedCard>
  );
});
UserListItem.displayName = 'UserListItem';

const Separator = () => <View style={styles.separator} />;

type EmptyStateProps = {
  initialLoading: boolean;
  isError: boolean;
  query: string;
  loadingLabel: string;
  errorLabel: string;
  emptyLabel: string;
  noResultsLabel: string;
};

const EmptyState = ({
  initialLoading,
  isError,
  query,
  loadingLabel,
  errorLabel,
  emptyLabel,
  noResultsLabel,
}: EmptyStateProps) => {
  if (initialLoading) {
    return (
      <View style={styles.empty}>
        <ActivityIndicator color={colors.primary} />
        <Text style={styles.emptyText}>{loadingLabel}</Text>
      </View>
    );
  }
  if (isError) {
    return (
      <View style={styles.empty}>
        <Ionicons name="cloud-offline-outline" size={32} color={colors.textMuted} />
        <Text style={styles.emptyText}>{errorLabel}</Text>
      </View>
    );
  }
  if (query.trim()) {
    return (
      <View style={styles.empty}>
        <Ionicons name="search-outline" size={32} color={colors.textMuted} />
        <Text style={styles.emptyText}>{noResultsLabel}</Text>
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
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
    gap: spacing.md,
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
  rowPressed: {
    opacity: 0.94,
    transform: [{ scale: 0.995 }],
  },
  rowContent: {
    flex: 1,
    gap: 2,
  },
  rowName: {
    ...typography.bodyStrong,
    color: colors.text,
  },
  rowMeta: {
    ...typography.caption,
    color: colors.textMuted,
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
