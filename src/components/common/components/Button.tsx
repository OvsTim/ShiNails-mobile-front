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
import {Progress, ProgressDark} from './Progress';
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
  variant?: 'filled' | 'outline' | 'empty' | 'white';
  onPress?: () => void;
  testID?: string;
};

export const Button: FC<Props> = ({
  disabled = false,
  font = 'I14',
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
    if (variant === 'outline' || variant === 'white') return 'green';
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
          variant === 'outline' ? (
            <ProgressDark size={20} />
          ) : (
            <Progress size={20} />
          )
        ) : (
          <Text
            numberOfLines={1}
            font={font}
            style={styles.text(disabled)}
            color={getTextColor()}>
            {text}
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create(theme => ({
  text: disabled => ({
    opacity: disabled ? 0.5 : 1,
  }),
  touchable: (disabled: boolean, color?: ColorValue, variant?: string) => ({
    alignItems: 'center',
    backgroundColor:
      variant === 'empty'
        ? theme.background.transparent
        : variant === 'white'
        ? theme.background.white
        : variant === 'outline'
        ? theme.background.white
        : color ?? theme.text.green,
    borderColor: variant === 'outline' ? theme.text.green : 'transparent',
    borderRadius: 32,
    borderWidth: variant === 'outline' ? 1 : 0,
    height: 52,
    justifyContent: 'center',
    // opacity: disabled ? 0.5 : 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
  }),
}));
