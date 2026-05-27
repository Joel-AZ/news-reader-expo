import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet } from 'react-native';
import { colors, radius } from '@/constants/theme';
import { useFavoritesStore, useIsFavorite } from '@/stores/favorites';

type Variant = 'pill' | 'flat';
type Size = 'sm' | 'md';

type Props = {
  id: number;
  size?: Size;
  variant?: Variant;
};

const DIMENSIONS: Record<Size, number> = { sm: 32, md: 36 };
const ICON_SIZES: Record<Size, number> = { sm: 18, md: 20 };

const FavoriteButton = ({ id, size = 'md', variant = 'pill' }: Props) => {
  const isFavorite = useIsFavorite(id);
  const toggle = useFavoritesStore((s) => s.toggle);
  const dimension = DIMENSIONS[size];
  const iconSize = ICON_SIZES[size];
  const isPill = variant === 'pill';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: isFavorite }}
      hitSlop={10}
      onPress={() => toggle(id)}
      style={({ pressed }) => [
        isPill && [styles.pill, { width: dimension, height: dimension }],
        pressed && styles.pressed,
      ]}
    >
      <Ionicons
        name={isFavorite ? 'heart' : 'heart-outline'}
        size={iconSize}
        color={isFavorite ? colors.danger : isPill ? colors.text : colors.textMuted}
      />
    </Pressable>
  );
};

export { FavoriteButton };
export default FavoriteButton;

const styles = StyleSheet.create({
  pill: {
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.7,
  },
});
