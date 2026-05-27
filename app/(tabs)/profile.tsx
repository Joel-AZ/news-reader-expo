import { Ionicons } from '@expo/vector-icons';
import type { ComponentProps, ReactNode } from 'react';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Avatar from '@/components/common/Avatar';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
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

        <Section title={t('profile.preferences')}>
          <Row
            icon="language-outline"
            label={t('profile.language')}
            right={<LanguageSwitcher />}
          />
          <Divider />
          <Row
            icon="notifications-outline"
            label={t('profile.notifications')}
            right={<Badge label={t('profile.soon')} />}
            disabled
          />
        </Section>

        <Section title={t('profile.account')}>
          <Row
            icon="information-circle-outline"
            label={t('profile.about')}
            right={<Text style={styles.rowMeta}>{t('profile.appVersion')}</Text>}
            onPress={() => {}}
          />
        </Section>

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

type SectionProps = {
  title: string;
  children: ReactNode;
};

const Section = ({ title, children }: SectionProps) => (
  <View style={styles.section}>
    <Text style={styles.sectionLabel}>{title}</Text>
    <View style={styles.sectionCard}>{children}</View>
  </View>
);

type RowProps = {
  icon: IconName;
  label: string;
  right?: ReactNode;
  onPress?: () => void;
  disabled?: boolean;
};

const Row = ({ icon, label, right, onPress, disabled }: RowProps) => {
  const isTappable = !!onPress && !disabled;
  return (
    <Pressable
      accessibilityRole={isTappable ? 'button' : undefined}
      onPress={isTappable ? onPress : undefined}
      disabled={!isTappable}
      style={({ pressed }) => [styles.row, pressed && isTappable && styles.rowPressed]}
    >
      <View style={styles.rowIcon}>
        <Ionicons name={icon} size={18} color={colors.primary} />
      </View>
      <Text style={styles.rowLabel}>{label}</Text>
      <View style={styles.rowRight}>
        {right}
        {isTappable ? (
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        ) : null}
      </View>
    </Pressable>
  );
};

const Divider = () => <View style={styles.divider} />;

const Badge = ({ label }: { label: string }) => (
  <View style={styles.badge}>
    <Text style={styles.badgeText}>{label}</Text>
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
  section: {
    gap: spacing.sm,
  },
  sectionLabel: {
    ...typography.caption,
    color: colors.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    fontWeight: '600',
    paddingHorizontal: spacing.xs,
  },
  sectionCard: {
    backgroundColor: colors.background,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
  },
  rowPressed: {
    backgroundColor: colors.surface,
  },
  rowIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: {
    ...typography.bodyStrong,
    color: colors.text,
    flex: 1,
  },
  rowRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  rowMeta: {
    ...typography.caption,
    color: colors.textMuted,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginLeft: spacing.md + 32 + spacing.md,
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
