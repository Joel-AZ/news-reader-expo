import { StyleSheet, Text, View } from 'react-native';
import { colors, typography } from '@/constants/theme';

type Props = {
  name?: string;
  size?: number;
};

const Avatar = ({ name, size = 44 }: Props) => {
  const initial = name?.trim()?.[0]?.toUpperCase() ?? '?';
  return (
    <View
      style={[
        styles.avatar,
        { width: size, height: size, borderRadius: size / 2 },
      ]}
    >
      <Text style={[styles.initial, { fontSize: size * 0.42 }]}>{initial}</Text>
    </View>
  );
};

export default Avatar;

const styles = StyleSheet.create({
  avatar: {
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initial: {
    ...typography.bodyStrong,
    color: colors.background,
    fontWeight: '700',
  },
});
