import type {FC, ReactNode} from 'react';
import {Platform, StyleProp, View, ViewStyle} from 'react-native';
import {BlurView as NativeBlurView} from '@sbaiahmed1/react-native-blur';

type BlurType =
  | 'dark'
  | 'light'
  | 'systemUltraThinMaterialDark'
  | 'systemUltraThinMaterialLight'
  | 'systemThinMaterialDark'
  | 'systemThinMaterialLight'
  | 'systemMaterialDark'
  | 'systemMaterialLight';

type Props = {
  blurAmount?: number;
  blurType?: BlurType;
  children?: ReactNode;
  /** Opacity for Android fallback (0–1). Default: 0.5 for dark, 0.6 for light. */
  androidOpacity?: number;
  style?: StyleProp<ViewStyle>;
};

export const BlurView: FC<Props> = ({
  blurAmount = 10,
  blurType = 'systemUltraThinMaterialDark',
  children,
  androidOpacity,
  style,
}) => {
  if (Platform.OS === 'android') {
    const isDark =
      typeof blurType === 'string' &&
      blurType.toLowerCase().includes('dark');
    const opacity = androidOpacity ?? (isDark ? 0.5 : 0.6);
    const backgroundColor = isDark
      ? `rgba(0, 0, 0, ${opacity})`
      : `rgba(255, 255, 255, ${opacity})`;

    return (
      <View style={[style, {backgroundColor}]}>
        {children}
      </View>
    );
  }

  return (
    <NativeBlurView
      blurAmount={blurAmount}
      blurType={blurType}
      style={style}>
      {children}
    </NativeBlurView>
  );
};
