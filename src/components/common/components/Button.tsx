import {FC} from 'react';
import {
  ColorValue,
  StyleProp,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import {FontsTypes, lightTheme} from 'assets';
import {StyleSheet} from 'react-native-unistyles';
import {Progress} from './Progress';
import {Text} from './Text';

type Props = {
  style?: StyleProp<ViewStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  loading?: boolean;
  color?: ColorValue;
  textColor?: keyof typeof lightTheme.text;
  font?: FontsTypes;
  text?: string;
  disabled?: boolean;
  variant?: 'filled' | 'outline';
  onPress?: () => void;
  testID?: string;
};

export const Button: FC<Props> = ({
  disabled = false,
  font = 'SF22',
  loading = false,
  onPress,
  style,
  color,
  containerStyle,
  text,
  textColor,
  variant = 'filled',
  testID,
}) => {
  const getTextColor = () => {
    if (textColor) return textColor;
    if (variant === 'outline') return 'accent';
    return 'contrast';
  };

  return (
    <View style={style}>
      <TouchableOpacity
        disabled={disabled || loading}
        style={[styles.touchable(disabled, color, variant), containerStyle]}
        onPress={onPress}
        testID={testID}>
        {loading ? (
          <Progress size={20} />
        ) : (
          <Text numberOfLines={1} font={font} color={getTextColor()}>
            {text}
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create(theme => ({
  touchable: (disabled: boolean, color?: ColorValue, variant?: string) => ({
    alignItems: 'center',
    backgroundColor:
      variant === 'outline'
        ? theme.background.primary
        : color ?? theme.accent.default,
    borderColor: variant === 'outline' ? theme.stroke.primary : 'transparent',
    borderRadius: 2,
    borderWidth: variant === 'outline' ? 1 : 0,
    boxShadow:
      variant === 'outline'
        ? undefined
        : [
            {
              blurRadius: 5,
              color: 'rgba(0, 0, 0, 0.25)',
              offsetX: 2,
              offsetY: 2,
              spreadDistance: 0,
            },
          ],
    flexBasis: 48,
    justifyContent: 'center',
    opacity: disabled ? 0.5 : 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  }),
}));
