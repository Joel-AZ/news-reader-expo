import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AnimatedCard from '@/components/news/AnimatedCard';
import CompactNewsCard from '@/components/news/CompactNewsCard';
import { colors, spacing, typography } from '@/constants/theme';
import type { News } from '@/models/news';
import { useFavoritesStore } from '@/stores/favorites';
import { useT } from '@/stores/locale';
import { useNewsStore } from '@/stores/news';

const SavedScreen = () => {
  const t = useT();
  const ids = useFavoritesStore((s) => s.ids);
  const items = useNewsStore((s) => s.items);

  const saved = useMemo(() => {
    const idSet = new Set(ids);
    return items.filter((item) => idSet.has(item.id));
  }, [ids, items]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('favorites.title')}</Text>
        <Text style={styles.subtitle}>
          {t('favorites.subtitle', { value: saved.length })}
        </Text>
      </View>

      <FlatList
        data={saved}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item, index }: { item: News; index: number }) => (
          <AnimatedCard index={index}>
            <CompactNewsCard
              news={item}
              onPress={() => router.push(`/news/${item.id}`)}
            />
          </AnimatedCard>
        )}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={Separator}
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

export default SavedScreen;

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
