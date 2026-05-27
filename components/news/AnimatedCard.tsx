import { useEffect, useRef, type ReactNode } from 'react';
import { Animated } from 'react-native';

type Props = {
  children: ReactNode;
  index?: number;
};

const STAGGER_MS = 60;
const STAGGER_MAX_MS = 240;
const DURATION_MS = 360;
const OFFSET_Y = 18;

const AnimatedCard = ({ children, index = 0 }: Props) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(OFFSET_Y)).current;

  useEffect(() => {
    const delay = Math.min(index * STAGGER_MS, STAGGER_MAX_MS);
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: DURATION_MS,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: DURATION_MS,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, [index, opacity, translateY]);

  return (
    <Animated.View style={{ opacity, transform: [{ translateY }] }}>
      {children}
    </Animated.View>
  );
};

export default AnimatedCard;
