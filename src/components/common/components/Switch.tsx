import {FC, useEffect, useRef} from 'react';
import {I18nManager, Pressable, ViewStyle} from 'react-native';
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import {StyleSheet, withUnistyles} from 'react-native-unistyles';

type SwitchProps = {
  value: boolean;
  onChange?: () => void;
  containerStyle?: ViewStyle;
  color?: {enabled: string; disabled: string};
  disabled?: boolean;
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const NotUniSwitch: FC<SwitchProps> = ({
  value = false,
  onChange,
  color = {disabled: 'gray', enabled: 'green'},
  containerStyle,
  disabled,
}) => {
  const firstRender = useRef<boolean>(true);

  const progress = useSharedValue(+value);
  const opacity = useSharedValue(1);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }

    progress.set(withTiming(+value, {duration: 300}));
  }, [value]);

  const backgroundColor = useDerivedValue(() =>
    interpolateColor(progress.value, [0, 1], [color?.disabled, color?.enabled]),
  );

  const rtlMultiplier = I18nManager.isRTL ? -1 : 1;
  const itemStyle = useAnimatedStyle(() => ({
    transform: [{translateX: rtlMultiplier * progress.value * 20}],
  }));

  const onPressIn = () => {
    opacity.set(withTiming(0.5));
  };

  const onPressOut = () => {
    opacity.set(withTiming(1));
  };

  return (
    <AnimatedPressable
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      disabled={disabled}
      onPress={onChange}
      style={[styles.container, containerStyle, {backgroundColor, opacity}]}>
      <Animated.View style={[styles.dot, itemStyle]} />
    </AnimatedPressable>
  );
};

export const Switch = withUnistyles(NotUniSwitch, theme => ({
  color: {
    disabled: theme.text.transparent04,
    enabled: theme.accent.default,
  },
}));

const styles = StyleSheet.create(theme => ({
  container: {
    borderRadius: 100,
    height: 30,
    justifyContent: 'center',
    overflow: 'hidden',
    padding: 2,
    width: 50,
  },
  dot: {
    aspectRatio: 1,
    backgroundColor: theme.text.contrast,
    borderRadius: 27 / 2,
    height: 27,
  },
}));
