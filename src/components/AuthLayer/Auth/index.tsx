import {FC} from 'react';
import {View} from 'react-native';
import {Button, Text, TextInput, Wrapper} from 'common/components';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import useAuthController from './controller';

type Props = {};
const Auth: FC<Props> = () => {
  const {t} = useTranslation(['auth']);
  const {
    error,
    loading,
    login,
    password,
    onButtonPress,
    buttonActive,
    onValueChange,
    keyboardHeight,
  } = useAuthController();
  return (
    <Wrapper style={styles.container}>
      <View style={styles.inputContainer}>
        <TextInput
          placeholder={t('auth:login')}
          value={login}
          onChangeText={value => onValueChange('login', value)}
          error={error}
        />
        <TextInput
          placeholder={t('auth:password')}
          type={'password'}
          value={password}
          onChangeText={value => onValueChange('password', value)}
          error={error}
        />

        {error ? <Text color={'red'}>{t('auth:error')}</Text> : null}
      </View>
      <Button
        text={t('auth:button')}
        disabled={!buttonActive}
        loading={loading}
        onPress={onButtonPress}
        style={{marginBottom: keyboardHeight}}
      />
    </Wrapper>
  );
};

export default Auth;

const styles = StyleSheet.create((theme, rt) => ({
  container: {
    backgroundColor: theme.colors.background,
    flex: 1,
    justifyContent: 'space-between',
    padding: 16,
    paddingBottom: 16 + rt.insets.bottom,
  },
  inputContainer: {gap: 16},
}));
