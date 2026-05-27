import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import type { ComponentProps, ReactNode } from 'react';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { usersApi } from '@/api/users';
import Avatar from '@/components/common/Avatar';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { formatDate } from '@/helpers/dates';
import { openLink, type LinkScheme } from '@/helpers/links';
import type { ApiUser } from '@/models/user';
import { useT } from '@/stores/locale';
import { useUsersStore } from '@/stores/users';

type IconName = ComponentProps<typeof Ionicons>['name'];

const UserDetail = () => {
  const t = useT();
  const params = useLocalSearchParams<{ id: string }>();
  const userId = Number(params.id);

  const cached = useUsersStore((s) => s.items.find((u) => u.id === userId)) ?? null;
  const [user, setUser] = useState<ApiUser | null>(cached);
  const [loading, setLoading] = useState(!cached);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (user) return;
    if (Number.isNaN(userId)) {
      setError(true);
      setLoading(false);
      return;
    }
    setLoading(true);
    usersApi
      .byId(userId)
      .then((fetched) => setUser(fetched))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [user, userId]);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/users');
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (error || !user) {
    return (
      <SafeAreaView style={styles.center} edges={['top', 'bottom']}>
        <Ionicons name="alert-circle-outline" size={36} color={colors.textMuted} />
        <Text style={styles.notFound}>{t('userDetail.notFound')}</Text>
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

  const fullName = `${user.firstname} ${user.lastname}`.trim();
  const addressLine = `${user.address.street}, ${user.address.suite}`;
  const cityLine = `${user.address.city} · ${user.address.zipcode}`;

  const handleOpen = (scheme: LinkScheme, value: string) =>
    openLink(scheme, value, {
      errorTitle: t('common.linkErrorTitle'),
      errorMessage: t('common.linkErrorMessage', { value }),
    });

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('detail.back')}
          hitSlop={12}
          onPress={goBack}
          style={({ pressed }) => [styles.iconButton, pressed && styles.iconPressed]}
        >
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.hero}>
          <Avatar name={fullName} size={96} />
          <Text style={styles.name}>{fullName}</Text>
          <Text style={styles.username}>@{user.login.username}</Text>
          <Text style={styles.memberSince}>
            {t('userDetail.memberSince', {
              date: formatDate(user.login.registered),
            })}
          </Text>
        </View>

        <Section title={t('userDetail.contact')}>
          <InfoRow
            icon="call-outline"
            label={t('userDetail.phone')}
            value={user.phone}
            onPress={() => handleOpen('tel', user.phone)}
          />
          <Divider />
          <InfoRow
            icon="mail-outline"
            label={t('userDetail.email')}
            value={user.email}
            onPress={() => handleOpen('mailto', user.email)}
          />
          <Divider />
          <InfoRow
            icon="globe-outline"
            label={t('userDetail.website')}
            value={user.website}
            onPress={() => handleOpen('web', user.website)}
          />
        </Section>

        <Section title={t('userDetail.company')}>
          <InfoRow
            icon="business-outline"
            label={user.company.name}
            value={user.company.catchPhrase}
          />
          <Divider />
          <InfoRow
            icon="briefcase-outline"
            label={t('userDetail.about')}
            value={user.company.bs}
          />
        </Section>

        <Section title={t('userDetail.address')}>
          <InfoRow
            icon="location-outline"
            label={addressLine}
            value={cityLine}
          />
        </Section>

        <Section title={t('userDetail.about')}>
          <InfoRow
            icon="calendar-outline"
            label={t('userDetail.birthDate')}
            value={formatDate(user.birthDate)}
          />
          <Divider />
          <InfoRow
            icon="at-outline"
            label={t('userDetail.username')}
            value={user.login.username}
          />
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
};

export default UserDetail;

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

type InfoRowProps = {
  icon: IconName;
  label: string;
  value: string;
  onPress?: () => void;
};

const InfoRow = ({ icon, label, value, onPress }: InfoRowProps) => {
  const isTappable = !!onPress;
  return (
    <Pressable
      accessibilityRole={isTappable ? 'button' : undefined}
      onPress={onPress}
      disabled={!isTappable}
      style={({ pressed }) => [styles.row, pressed && isTappable && styles.rowPressed]}
    >
      <View style={styles.rowIcon}>
        <Ionicons name={icon} size={18} color={colors.primary} />
      </View>
      <View style={styles.rowText}>
        <Text style={styles.rowLabel} numberOfLines={1}>
          {label}
        </Text>
        <Text style={styles.rowValue} numberOfLines={2}>
          {value}
        </Text>
      </View>
      {isTappable ? (
        <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
      ) : null}
    </Pressable>
  );
};

const Divider = () => <View style={styles.divider} />;

const styles = StyleSheet.create({
  safe: {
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
  topBar: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: radius.pill,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPressed: {
    backgroundColor: colors.surface,
  },
  scroll: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  hero: {
    alignItems: 'center',
    gap: spacing.xs,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
  },
  name: {
    ...typography.title,
    color: colors.text,
    marginTop: spacing.sm,
    textAlign: 'center',
  },
  username: {
    ...typography.body,
    color: colors.primary,
    fontWeight: '600',
  },
  memberSince: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.xs,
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
  rowText: {
    flex: 1,
    gap: 2,
  },
  rowLabel: {
    ...typography.bodyStrong,
    color: colors.text,
  },
  rowValue: {
    ...typography.caption,
    color: colors.textMuted,
    lineHeight: 18,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginLeft: spacing.md + 32 + spacing.md,
  },
});
