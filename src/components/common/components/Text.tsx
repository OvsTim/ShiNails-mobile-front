import {FC} from 'react';
import {StyleSheet, Text as NativeText, TextProps} from 'react-native';
import {FontsTypes, lightTheme} from 'assets';
import Animated, {AnimatedProps} from 'react-native-reanimated';
import {useUnistyles} from 'react-native-unistyles';

type RNTextProps = AnimatedProps<TextProps> & {
  color?: keyof typeof lightTheme.text;
  center?: boolean;
  font?: FontsTypes;
  flex?: boolean;
};

const AnimatedText = Animated.createAnimatedComponent(NativeText);

const NotUniText: FC<RNTextProps> = props => {
  const {theme} = useUnistyles();

  return (
    <AnimatedText
      {...props}
      //@ts-ignore
      style={[
        props.center ? styles.textAlign : undefined,
        {color: props.color ? theme.text[props.color] : theme.text.primary},
        props.flex ? styles.flex : undefined,
        props.font ? theme.fonts[props.font] : theme.fonts.SF17,
        props.style,
      ]}
    />
  );
};

const styles = StyleSheet.create({
  flex: {flex: 1},
  textAlign: {textAlign: 'center'},
});

export const Text = NotUniText;
