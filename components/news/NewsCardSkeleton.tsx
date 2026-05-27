import { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '@/constants/theme';

type Props = {
  variant?: 'featured' | 'compact';
};

const NewsCardSkeleton = ({ variant = 'compact' }: Props) => {
  const opacity = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.4,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [opacity]);

  if (variant === 'featured') {
    return (
      <Animated.View style={[styles.featured, { opacity }]}>
        <View style={styles.featuredImage} />
        <View style={styles.featuredBody}>
          <View style={styles.badge} />
          <View style={[styles.line, styles.lineLg]} />
          <View style={[styles.line, styles.lineLg, { width: '70%' }]} />
          <View style={[styles.line, { width: '40%' }]} />
        </View>
      </Animated.View>
    );
  }

  return (
    <Animated.View style={[styles.compact, { opacity }]}>
      <View style={styles.compactImage} />
      <View style={styles.compactBody}>
        <View style={[styles.line, styles.lineLg]} />
        <View style={[styles.line, styles.lineLg, { width: '80%' }]} />
        <View style={[styles.line, { width: '50%' }]} />
      </View>
    </Animated.View>
  );
};

export default NewsCardSkeleton;

const styles = StyleSheet.create({
  featured: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  featuredImage: {
    aspectRatio: 16 / 10,
    backgroundColor: colors.surface,
  },
  featuredBody: {
    padding: spacing.lg,
    gap: spacing.sm,
  },
  compact: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.sm,
    gap: spacing.md,
  },
  compactImage: {
    width: 88,
    height: 88,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  compactBody: {
    flex: 1,
    gap: spacing.xs,
    paddingVertical: spacing.xs,
  },
  badge: {
    width: 80,
    height: 20,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
  },
  line: {
    height: 10,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
  },
  lineLg: {
    height: 16,
  },
});
