import {forwardRef, useImperativeHandle, useRef, useState} from 'react';
import {
  Platform,
  Pressable,
  StyleProp,
  TextInput as RNTextInput,
  FocusEvent,
  TextInputProps,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import {EyeClose, EyeOpen} from 'assets/svg';
import {Text} from 'common/components';
import {StyleSheet, withUnistyles} from 'react-native-unistyles';

type Props = TextInputProps & {
  error?: boolean;
  type: 'text' | 'password';
  containerStyle?: StyleProp<ViewStyle>;
};

const TextInput = forwardRef<RNTextInput, Props>((props, ref) => {
  const innerRef = useRef<RNTextInput | null>(null);

  useImperativeHandle(ref, () => innerRef.current!);

  const [isShowingPassword, setIsShowingPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const onFocus = (e: FocusEvent) => {
    setIsFocused(true);
    props.onFocus?.(e);
  };

  const onBlur = (e: FocusEvent) => {
    setIsFocused(false);
    props.onBlur?.(e);
  };

  const togglePassword = () => {
    setIsShowingPassword(prevState => !prevState);
  };

  const onPress = () => innerRef.current?.focus();

  return (
    <Pressable
      onPress={onPress}
      style={[styles.container(isFocused, props.error), props.containerStyle]}>
      {props.type === 'password' && <View style={styles.empty} />}
      <RNTextInput
        {...props}
        ref={innerRef}
        placeholder={undefined}
        secureTextEntry={props.type === 'password' && !isShowingPassword}
        onFocus={onFocus}
        onBlur={onBlur}
        style={[styles.font, styles.textInput]}
      />
      {props.type === 'password' && (
        <TouchableOpacity onPress={togglePassword} style={styles.password}>
          {isShowingPassword ? <EyeOpen /> : <EyeClose />}
        </TouchableOpacity>
      )}
      {!props.value?.length && (
        <View
          pointerEvents={'none'}
          style={[StyleSheet.absoluteFill, styles.placeholder]}>
          <Text font={'SF17'} color={'transparent06'}>
            {props.placeholder}
          </Text>
        </View>
      )}
    </Pressable>
  );
});

export type {RNTextInput as TextInputRef};
export default withUnistyles(TextInput);

const styles = StyleSheet.create(theme => ({
  container: (focused: boolean, error?: boolean) => ({
    backgroundColor: focused
      ? `${theme.text.primary}0A`
      : error
      ? `${theme.accent.red}0A`
      : theme.background.primary,
    borderColor: error
      ? theme.accent.red
      : focused
      ? theme.text.primary
      : theme.text.transparent06,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 5,
    height: 40,
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
  }),
  empty: {width: 25},
  font: theme.fonts.SF22,
  password: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  textInput: {
    color: theme.text.primary,
    flex: 1,
    height: 22,
    margin: 0,
    marginTop: Platform.OS === 'ios' ? -5 : 0,
    padding: 0,
    textAlign: 'center',
  },
}));
