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
  type: 'text' | 'textBrown' | 'password' | 'passwordBrown';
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
      style={[
        styles.container(isFocused, props.type, props.error, props.multiline),
        props.containerStyle,
      ]}>
      {/*{props.type === 'password' && <View style={styles.empty} />}≈*/}
      <RNTextInput
        {...props}
        ref={innerRef}
        placeholder={undefined}
        placeholderTextColor={'#FFFFFF3D'}
        secureTextEntry={props.type === 'password' && !isShowingPassword}
        onFocus={onFocus}
        onBlur={onBlur}
        style={
          props.type === 'textBrown' || props.type === 'passwordBrown'
            ? [
                props.multiline
                  ? styles.textInputBrownMultiline
                  : styles.textInputBrown,
                props.style,
              ]
            : [styles.textInput, props.style]
        }
      />
      {props.type === 'password' && (
        <TouchableOpacity onPress={togglePassword} style={styles.password}>
          {isShowingPassword ? <EyeOpen /> : <EyeClose />}
        </TouchableOpacity>
      )}
      {!props.value?.length && (
        <View
          pointerEvents={'none'}
          style={[
            StyleSheet.absoluteFill,
            props.multiline ? styles.placeholderMultiline : styles.placeholder,
          ]}>
          <Text
            font={'I14'}
            style={
              props.type === 'textBrown' || props.type === 'passwordBrown'
                ? styles.phBrownGray
                : styles.ph
            }>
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
  container: (
    focused: boolean,
    type: string,
    error?: boolean,
    multiline?: boolean,
  ) => ({
    backgroundColor:
      type === 'textBrown'
        ? theme.background.white
        : theme.colors.inputBackgroundColor,
    borderColor: error
      ? theme.text.red
      : // : focused
        // ? theme.text.white
        theme.background.transparent,
    borderRadius: 26,
    borderWidth: 1,
    flexDirection: 'row',
    ...(multiline ? {minHeight: 52} : {height: 52}),
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 18,
  }),
  password: {
    alignItems: 'flex-start',
    justifyContent: 'center',
    marginLeft: 20,
  },

  ph: {color: theme.text.placeholder},
  phBrownGray: {color: theme.text.placeholderBrownGray},
  placeholder: {
    alignItems: 'flex-start',
    justifyContent: 'center',
    marginLeft: 20,
  },
  placeholderMultiline: {
    alignItems: 'flex-start',
    justifyContent: 'flex-start',
    marginLeft: 20,
    paddingTop: 18,
  },
  textInput: {
    color: theme.text.white,
    flex: 1,
    fontFamily: 'Involve-Medium',
    fontSize: 14,
    fontWeight: '500',
    height: 22,
    margin: 0,
    marginTop: Platform.OS === 'ios' ? -5 : -5,
    padding: 0,
    textAlign: 'left',
  },
  textInputBrown: {
    color: theme.text.black,
    flex: 1,
    fontFamily: 'Involve-Medium',
    fontSize: 14,
    fontWeight: '500',
    height: 22,
    margin: 0,
    marginTop: Platform.OS === 'ios' ? -5 : -5,
    padding: 0,
    textAlign: 'left',
  },
  textInputBrownMultiline: {
    color: theme.text.black,
    flex: 1,
    fontFamily: 'Involve-Medium',
    fontSize: 14,
    fontWeight: '500',
    margin: 0,
    marginTop: Platform.OS === 'ios' ? -5 : -5,
    minHeight: 22,
    padding: 0,
    textAlign: 'left',
    textAlignVertical: 'top',
  },
}));
