import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { memo, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Avatar from '@/components/common/Avatar';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useHydratedFetch } from '@/hooks/useHydratedFetch';
import type { ApiComment } from '@/models/comment';
import type { ApiUser } from '@/models/user';
import { useCommentsStore } from '@/stores/comments';
import { useT } from '@/stores/locale';
import { useUsersStore } from '@/stores/users';

type Props = {
  postId: number;
};

type SortKey = 'recent' | 'oldest' | 'longest';
const SORT_KEYS: SortKey[] = ['recent', 'oldest', 'longest'];

const CommentsSection = ({ postId }: Props) => {
  const t = useT();
  const items = useCommentsStore((s) => s.items);
  const status = useCommentsStore((s) => s.status);
  const hasHydrated = useCommentsStore((s) => s.hasHydrated);
  const fetchComments = useCommentsStore((s) => s.fetch);

  const users = useUsersStore((s) => s.items);
  const usersHydrated = useUsersStore((s) => s.hasHydrated);
  const fetchUsers = useUsersStore((s) => s.fetch);

  const [sort, setSort] = useState<SortKey>('recent');
  const [sortOpen, setSortOpen] = useState(false);

  useHydratedFetch(hasHydrated, fetchComments);
  useHydratedFetch(usersHydrated, fetchUsers);

  const comments = useMemo(
    () => items.filter((c) => c.postId === postId),
    [items, postId],
  );

  const sortedComments = useMemo(() => {
    const list = [...comments];
    if (sort === 'recent') list.sort((a, b) => b.id - a.id);
    else if (sort === 'oldest') list.sort((a, b) => a.id - b.id);
    else list.sort((a, b) => b.comment.length - a.comment.length);
    return list;
  }, [comments, sort]);

  const userById = useMemo(() => {
    const map = new Map<number, ApiUser>();
    for (const u of users) map.set(u.id, u);
    return map;
  }, [users]);

  const isInitialLoading = status === 'loading' && items.length === 0;
  const titleLabel = `${t('comments.title')} (${comments.length})`;

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>{titleLabel}</Text>
        {comments.length > 0 ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => setSortOpen((v) => !v)}
            style={({ pressed }) => [styles.sortTrigger, pressed && styles.sortTriggerPressed]}
          >
            <Text style={styles.sortTriggerLabel}>{t(`comments.sort.${sort}`)}</Text>
            <Ionicons
              name={sortOpen ? 'chevron-up' : 'chevron-down'}
              size={16}
              color={colors.textMuted}
            />
          </Pressable>
        ) : null}
      </View>

      {sortOpen ? (
        <View style={styles.sortMenu}>
          {SORT_KEYS.map((key) => {
            const active = key === sort;
            return (
              <Pressable
                key={key}
                accessibilityRole="button"
                onPress={() => {
                  setSort(key);
                  setSortOpen(false);
                }}
                style={({ pressed }) => [
                  styles.sortItem,
                  pressed && styles.sortItemPressed,
                ]}
              >
                <Text
                  style={[styles.sortItemLabel, active && styles.sortItemLabelActive]}
                >
                  {t(`comments.sort.${key}`)}
                </Text>
                {active ? (
                  <Ionicons name="checkmark" size={16} color={colors.primary} />
                ) : null}
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {isInitialLoading ? (
        <View style={styles.state}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.stateText}>{t('comments.loading')}</Text>
        </View>
      ) : status === 'error' ? (
        <View style={styles.state}>
          <Ionicons name="cloud-offline-outline" size={28} color={colors.textMuted} />
          <Text style={styles.stateText}>{t('comments.error')}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => fetchComments(true)}
            style={({ pressed }) => [styles.retry, pressed && styles.retryPressed]}
          >
            <Text style={styles.retryText}>{t('comments.retry')}</Text>
          </Pressable>
        </View>
      ) : comments.length === 0 ? (
        <View style={styles.state}>
          <Ionicons name="chatbubbles-outline" size={28} color={colors.textMuted} />
          <Text style={styles.stateText}>{t('comments.empty')}</Text>
          <Text style={styles.stateHint}>{t('comments.emptyHint')}</Text>
        </View>
      ) : (
        <View style={styles.list}>
          {sortedComments.map((comment) => (
            <CommentCard
              key={comment.id}
              comment={comment}
              user={userById.get(comment.userId) ?? null}
              unknownLabel={t('comments.unknownUser')}
              replyLabel={t('comments.reply')}
              timeAgoLabel={t('comments.timeAgo', {
                value: 1 + ((comment.id * 7) % 23),
              })}
              likes={1 + ((comment.id * 13) % 30)}
            />
          ))}
        </View>
      )}
    </View>
  );
};

export default memo(CommentsSection);

type CommentCardProps = {
  comment: ApiComment;
  user: ApiUser | null;
  unknownLabel: string;
  replyLabel: string;
  timeAgoLabel: string;
  likes: number;
};

const CommentCard = memo(
  ({ comment, user, unknownLabel, replyLabel, timeAgoLabel, likes }: CommentCardProps) => {
    const fullName = user ? `${user.firstname} ${user.lastname}`.trim() : unknownLabel;
    const openUser = user ? () => router.push(`/users/${user.id}`) : undefined;

    return (
      <View style={styles.card}>
        <View style={styles.cardTopRow}>
          <Pressable
            accessibilityRole={openUser ? 'button' : undefined}
            onPress={openUser}
            disabled={!openUser}
          >
            <Avatar name={fullName} size={40} />
          </Pressable>
          <View style={styles.cardBody}>
            <View style={styles.cardHeader}>
              <Pressable
                accessibilityRole={openUser ? 'button' : undefined}
                onPress={openUser}
                disabled={!openUser}
                hitSlop={4}
              >
                <Text style={styles.cardName} numberOfLines={1}>
                  {fullName}
                </Text>
              </Pressable>
              <Text style={styles.cardTime}>{timeAgoLabel}</Text>
            </View>
            <Text style={styles.cardText}>{comment.comment}</Text>
            <View style={styles.cardActions}>
              <Text style={styles.replyLabel}>{replyLabel}</Text>
              <View style={styles.likes}>
                <Ionicons name="thumbs-up-outline" size={14} color={colors.textMuted} />
                <Text style={styles.likesCount}>{likes}</Text>
              </View>
            </View>
          </View>
        </View>
      </View>
    );
  },
);
CommentCard.displayName = 'CommentCard';

const styles = StyleSheet.create({
  container: {
    marginTop: spacing.lg,
    gap: spacing.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  title: {
    ...typography.heading,
    color: colors.text,
    fontWeight: '700',
  },
  sortTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
  },
  sortTriggerPressed: {
    backgroundColor: colors.surface,
  },
  sortTriggerLabel: {
    ...typography.caption,
    color: colors.textMuted,
    fontWeight: '600',
  },
  sortMenu: {
    backgroundColor: colors.background,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  sortItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  sortItemPressed: {
    backgroundColor: colors.surface,
  },
  sortItemLabel: {
    ...typography.body,
    color: colors.text,
  },
  sortItemLabelActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  list: {
    gap: spacing.xs,
  },
  card: {
    backgroundColor: colors.background,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  cardTopRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  cardBody: {
    flex: 1,
    gap: spacing.xs,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexWrap: 'wrap',
  },
  cardName: {
    ...typography.bodyStrong,
    color: colors.text,
  },
  cardTime: {
    ...typography.caption,
    color: colors.textMuted,
  },
  cardText: {
    ...typography.body,
    color: colors.text,
    lineHeight: 22,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  replyLabel: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
  likes: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  likesCount: {
    ...typography.caption,
    color: colors.textMuted,
    fontWeight: '600',
  },
  state: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.background,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stateText: {
    ...typography.body,
    color: colors.text,
    textAlign: 'center',
  },
  stateHint: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
  },
  retry: {
    marginTop: spacing.xs,
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  retryPressed: {
    backgroundColor: colors.surface,
  },
  retryText: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
});
