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
        style={styles.textInput}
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
          <Text font={'I14'} color={'primary'}>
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
      : theme.background.white,
    borderColor: error
      ? theme.text.red
      : focused
      ? theme.text.primary
      : theme.text.primary,
    borderRadius: 26,
    borderWidth: 1,
    flexDirection: 'row',
    height: 52,
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 18,
  }),
  password: {
    alignItems: 'flex-start',
    justifyContent: 'center',
    marginLeft: 20,
  },
  placeholder: {
    alignItems: 'flex-start',
    justifyContent: 'center',
    marginLeft: 20,
  },
  textInput: {
    color: theme.text.primary,
    flex: 1,
    fontFamily: 'Involve-Medium',
    fontSize: 14,
    fontWeight: '500',
    height: 22,
    margin: 0,
    marginTop: Platform.OS === 'ios' ? -5 : 0,
    padding: 0,
    textAlign: 'left',
  },
}));
