import {FC, useEffect} from 'react';
import {Text} from 'common/components';
import {GestureDetector, Gesture} from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import {StyleSheet, UnistylesRuntime} from 'react-native-unistyles';
import {scheduleOnRN} from 'react-native-worklets';

const INITIAL_POSITION = -100 - UnistylesRuntime.insets.top;

export interface ToastProps {
  message: string;
  visible: boolean;
  type?: ToastType;
  onHide?: () => void;
}

export type ToastType = 'error' | 'warn' | 'success' | 'loading' | 'none';

export const Toast: FC<ToastProps> = ({
  message,
  visible,
  type = 'none',
  onHide = () => {},
}) => {
  const translateY = useSharedValue(INITIAL_POSITION);
  const context = useSharedValue({y: 0});

  useEffect(() => {
    if (visible && type !== 'none') {
      translateY.value = withSpring(0);
      // SystemBars.setStyle('light');

      if (type !== 'loading') {
        const timer = setTimeout(() => {
          translateY.value = withTiming(INITIAL_POSITION, {duration: 300});
          // SystemBars.setStyle('dark');

          onHide?.();
        }, 3000);
        return () => clearTimeout(timer);
      }
    } else {
      translateY.value = withTiming(INITIAL_POSITION, {duration: 300});
      // SystemBars.setStyle('dark');
    }
  }, [visible, type, translateY, onHide]);

  const panGesture = Gesture.Pan()
    .onStart(() => {
      context.value = {y: translateY.value};
    })
    .onUpdate(event => {
      translateY.value = event.translationY + context.value.y;
      translateY.value = Math.min(
        Math.max(translateY.value, INITIAL_POSITION),
        0,
      );
    })
    .onEnd(() => {
      if (translateY.value < -50) {
        translateY.value = withSpring(INITIAL_POSITION);
        scheduleOnRN(onHide);
      } else {
        translateY.value = withSpring(0);
      }
    });

  const tapGesture = Gesture.Tap().onStart(() => {
    translateY.value = withSpring(INITIAL_POSITION);
    scheduleOnRN(onHide);
  });

  const composedGesture = Gesture.Simultaneous(panGesture, tapGesture);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{translateY: translateY.value}],
  }));

  if (type === 'none') {
    return null;
  }

  return (
    <GestureDetector gesture={composedGesture}>
      <Animated.View style={[styles.container, styles[type], animatedStyle]}>
        <Text font={'I12'} color={'contrast'}>
          {message}
        </Text>
      </Animated.View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create((theme, rt) => ({
  container: {
    alignItems: 'center',
    borderRadius: 16,
    justifyContent: 'center',
    left: 16,
    marginTop: rt.insets.top + 16,
    padding: 12,
    position: 'absolute',
    right: 16,
    zIndex: 9999,
  },
  error: {
    backgroundColor: theme.accent.red,
  },
  loading: {
    backgroundColor: theme.accent.default,
  },
  success: {
    backgroundColor: theme.text.green,
  },
  warn: {
    backgroundColor: theme.accent.yellow,
  },
}));
