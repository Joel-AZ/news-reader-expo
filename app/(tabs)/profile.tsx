import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps } from 'react';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Avatar from '@/components/common/Avatar';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import { ListDivider, ListRow, ListSection } from '@/components/common/ListSection';
import { getCategoryId } from '@/constants/categories';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useAuthStore } from '@/stores/auth';
import { useFavoritesStore } from '@/stores/favorites';
import { useLocaleStore, useT } from '@/stores/locale';
import { useNewsStore } from '@/stores/news';

type IconName = ComponentProps<typeof Ionicons>['name'];

const ProfileScreen = () => {
  const t = useT();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const favoriteIds = useFavoritesStore((s) => s.ids);
  const items = useNewsStore((s) => s.items);
  const locale = useLocaleStore((s) => s.locale);

  const categoriesExplored = useMemo(() => {
    if (favoriteIds.length === 0) return 0;
    const idSet = new Set(favoriteIds);
    const categories = new Set<string>();
    for (const item of items) {
      if (idSet.has(item.id)) categories.add(getCategoryId(item.id));
    }
    return categories.size;
  }, [favoriteIds, items]);

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.identity}>
          <Avatar name={user?.name} size={96} />
          <Text style={styles.name}>{user?.name ?? '—'}</Text>
          <Text style={styles.email}>{user?.email ?? '—'}</Text>
        </View>

        <View style={styles.statsRow}>
          <StatCard
            icon="heart"
            value={String(favoriteIds.length)}
            label={t('profile.stats.favorites')}
          />
          <StatCard
            icon="albums-outline"
            value={String(categoriesExplored)}
            label={t('profile.stats.categories')}
          />
          <StatCard
            icon="language-outline"
            value={locale.toUpperCase()}
            label={t('profile.stats.language')}
          />
        </View>

        <ListSection title={t('profile.preferences')}>
          <ListRow
            icon="language-outline"
            label={t('profile.language')}
            right={<LanguageSwitcher />}
          />
          <ListDivider />
          <ListRow
            icon="notifications-outline"
            label={t('profile.notifications')}
            right={
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{t('profile.soon')}</Text>
              </View>
            }
            disabled
          />
        </ListSection>

        <ListSection title={t('profile.account')}>
          <ListRow
            icon="information-circle-outline"
            label={t('profile.about')}
            right={<Text style={styles.rowMeta}>{t('profile.appVersion')}</Text>}
            onPress={() => {}}
          />
        </ListSection>

        <Pressable
          accessibilityRole="button"
          onPress={logout}
          style={({ pressed }) => [
            styles.signOut,
            pressed && styles.signOutPressed,
          ]}
        >
          <Ionicons name="log-out-outline" size={20} color={colors.danger} />
          <Text style={styles.signOutLabel}>{t('profile.signOut')}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
};

export default ProfileScreen;

type StatCardProps = {
  icon: IconName;
  value: string;
  label: string;
};

const StatCard = ({ icon, value, label }: StatCardProps) => (
  <View style={styles.statCard}>
    <Ionicons name={icon} size={20} color={colors.primary} />
    <Text style={styles.statValue}>{value}</Text>
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.pageBackground,
  },
  scroll: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  identity: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingTop: spacing.md,
  },
  name: {
    ...typography.title,
    color: colors.text,
    marginTop: spacing.xs,
  },
  email: {
    ...typography.body,
    color: colors.textMuted,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  statCard: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
    gap: spacing.xs,
  },
  statValue: {
    ...typography.heading,
    color: colors.text,
    fontWeight: '800',
  },
  statLabel: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
  },
  rowMeta: {
    ...typography.caption,
    color: colors.textMuted,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  badgeText: {
    ...typography.caption,
    color: colors.textMuted,
    fontWeight: '600',
  },
  signOut: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.danger,
    backgroundColor: colors.background,
    marginTop: spacing.sm,
  },
  signOutPressed: {
    backgroundColor: '#FEF2F2',
  },
  signOutLabel: {
    ...typography.bodyStrong,
    color: colors.danger,
  },
});
