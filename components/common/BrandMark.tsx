import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radius, spacing, typography } from '@/constants/theme';
import { useT } from '@/stores/locale';

type Variant = 'inline' | 'hero';

type Props = {
  variant?: Variant;
  showName?: boolean;
  tagline?: string;
};

export function BrandMark({ variant = 'inline', showName = true, tagline }: Props) {
  const t = useT();
  const isHero = variant === 'hero';
  const iconSize = isHero ? 36 : 22;
  const markSize = isHero ? 72 : 40;

  return (
    <View style={[styles.container, isHero && styles.heroContainer]}>
      <View
        style={[
          styles.mark,
          { width: markSize, height: markSize, borderRadius: isHero ? radius.xl : radius.md },
        ]}
      >
        <Ionicons name="newspaper-outline" size={iconSize} color={colors.background} />
      </View>
      {showName ? (
        <Text style={[styles.name, isHero && styles.heroName]}>{t('brand')}</Text>
      ) : null}
      {isHero && tagline ? <Text style={styles.tagline}>{tagline}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  heroContainer: {
    flexDirection: 'column',
    gap: spacing.md,
  },
  mark: {
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    ...typography.bodyStrong,
    color: colors.text,
  },
  heroName: {
    ...typography.display,
    color: colors.text,
    marginTop: spacing.xs,
  },
  tagline: {
    ...typography.body,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: -spacing.xs,
  },
});
