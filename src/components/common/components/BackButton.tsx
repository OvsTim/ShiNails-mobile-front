import {FC} from 'react';
import {
  I18nManager,
  Image,
  Keyboard,
  StyleProp,
  StyleSheet,
  TouchableOpacity,
  ViewStyle,
} from 'react-native';
import {useNavigation, useNavigationState} from '@react-navigation/native';
import {images} from 'assets';

type Props = {
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
  disabled?: boolean;
};

export const BackButton: FC<Props> = ({style, onPress, disabled}) => {
  const navigation = useNavigation();

  // Проверяем можно ли вернуться назад
  const canGoBack = useNavigationState(state => {
    const currentRoute = state.routes[state.index];
    const currentStack = currentRoute.state;

    if (currentStack && currentStack.index && currentStack.index > 0) {
      return true;
    }

    return state.index > 0;
  });

  const handlePress = () => {
    Keyboard.dismiss();

    if (onPress) {
      onPress();
    } else if (canGoBack && !disabled) {
      navigation.goBack();
    }
  };

  if (disabled || (!canGoBack && !onPress)) {
    return null;
  }

  return (
    <TouchableOpacity
      style={[styles.container, style]}
      onPress={handlePress}
      disabled={disabled}>
      <Image
        source={images.arrow_btn_white}
        style={I18nManager.isRTL ? styles.iconRotate : styles.icon}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    height: 156 / 3,
    justifyContent: 'center',
    width: 156 / 3,
  },
  icon: {
    height: 156 / 3,
    transform: [{rotate: '180deg'}],
    width: 156 / 3,
  },
  iconRotate: {
    height: 156 / 3,
    width: 156 / 3,
  },
});
