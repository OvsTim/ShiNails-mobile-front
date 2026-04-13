import {FC} from 'react';
import {ImageBackground, Platform, TouchableOpacity, View} from 'react-native';
import {StaticScreenProps} from '@react-navigation/core';
import {useNavigation} from '@react-navigation/native';
import {BlurView} from '@sbaiahmed1/react-native-blur';
import useLoginController from 'AuthLayer/Login/controller.tsx';
import {
  AuthSkipChip,
  Button,
  Text,
  TextInput,
  Wrapper,
} from 'common/components';
import {useGuestEntry, useKeyboard} from 'hooks';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import images from '../../../assets/images';
import Apple from '../../../assets/svg/Apple.tsx';
import Google from '../../../assets/svg/Google.tsx';
type Props = StaticScreenProps<undefined>;
const Login: FC<Props> = () => {
  const {t} = useTranslation(['login']);
  const navigation = useNavigation();
  const {height: keyboardHeight} = useKeyboard();
  const controller = useLoginController();
  const guestAuth = useGuestEntry();

  return (
    <Wrapper style={styles.container}>
      <ImageBackground
        style={styles.container}
        source={images.auth_background_2}>
        <BlurView
          blurType={'systemUltraThinMaterialDark'}
          blurAmount={30}
          style={styles.blurView}>
          <View style={[styles.blurInnerView, {paddingBottom: keyboardHeight}]}>
            <Text style={styles.title} font={'I22Semibold'}>
              {t('login:loginTitle')}
            </Text>
            <Text style={styles.subtitle} font={'I14'}>
              {t('login:loginSubtitle')}
            </Text>
            <TextInput
              value={controller.login}
              onChangeText={controller.setLogin}
              containerStyle={[styles.input, styles.mt16]}
              placeholder={t('login:phoneOrEmail')}
            />
            <TextInput
              value={controller.password}
              onChangeText={controller.setPassword}
              containerStyle={[styles.input, styles.mt10]}
              placeholder={t('login:password')}
              type={'password'}
            />
            <TouchableOpacity
              onPress={() => navigation.navigate('ResetPassword')}>
              <Text style={styles.forgotText} font={'I14Semibold'}>
                {t('login:forgotPassword')}
              </Text>
            </TouchableOpacity>
            <Button
              disabled={
                !controller.login || !controller.password || guestAuth.loading
              }
              loading={controller.loading}
              style={styles.skip}
              text={t('login:login')}
              onPress={controller.onLoginPressed}
            />
            {controller.error || guestAuth.error ? (
              <Text font={'I12'} style={styles.errorText}>
                {controller.error || guestAuth.error}
              </Text>
            ) : null}
            <View style={[styles.orRow, styles.mt16]}>
              <View style={styles.divider} />
              <Text style={styles.orText} font={'I14'}>
                {t('login:or')}
              </Text>
              <View style={styles.divider} />
            </View>
            <View style={[styles.socialsRow, styles.mt16]}>
              {controller.googleSupported ? (
                <TouchableOpacity
                  disabled={guestAuth.loading}
                  onPress={controller.onGooglePressed}>
                  <Google />
                </TouchableOpacity>
              ) : null}
              {controller.appleSupported ? (
                <TouchableOpacity
                  disabled={guestAuth.loading}
                  onPress={controller.onApplePressed}>
                  <Apple />
                </TouchableOpacity>
              ) : null}
            </View>
            <View style={[styles.alreadyRow, styles.mt16]}>
              <Text style={styles.alreadyText} font={'I14'}>
                {t('login:dontHaveAccount')}
              </Text>
              <TouchableOpacity
                onPress={() => navigation.navigate('SignUpPager')}>
                <Text style={styles.loginText} font={'I14'}>
                  {t('login:register')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </BlurView>
        <AuthSkipChip
          disabled={controller.loading}
          label={t('login:skip')}
          loading={guestAuth.loading}
          onPress={guestAuth.signInAsGuest}
          style={styles.skipChip}
        />
      </ImageBackground>
    </Wrapper>
  );
};

export default Login;
const styles = StyleSheet.create((theme, rt) => ({
  alreadyRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
    marginBottom:
      Platform.OS === 'ios' ? rt.insets.bottom + 32 : rt.insets.bottom + 16,
  },
  alreadyText: {color: theme.background.white, opacity: 0.54},
  blurInnerView: {
    alignItems: 'center',
  },

  blurView: {
    alignItems: 'center',
    borderTopEndRadius: 20,

    borderTopStartRadius: 20,
    bottom: Platform.OS === 'ios' ? -rt.insets.bottom : 0,
    position: 'absolute',

    width: '100%',
  },

  container: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  continueText: {
    color: theme.background.green,
  },
  divider: {
    backgroundColor: '#FFF',
    height: 1,
    opacity: 0.08,
    width: rt.screen.width / 2 - 40,
  },
  errorText: {
    color: theme.text.red,
    marginTop: 16,
    paddingHorizontal: 20,
    textAlign: 'center',
  },
  forgotText: {
    color: theme.background.white,
    paddingVertical: 16,
  },
  input: {
    marginHorizontal: 16,
  },
  loginText: {color: theme.background.white},

  mt10: {marginTop: 10},
  mt16: {marginTop: 16},

  orRow: {alignItems: 'center', flexDirection: 'row', gap: 12},
  orText: {
    color: theme.background.white,
  },
  skip: {
    marginHorizontal: 16,
    width: rt.screen.width - 32,
  },
  skipChip: {
    elevation: 4,
    position: 'absolute',
    right: 16,
    top: rt.insets.top + 36,
    zIndex: 4,
  },
  socialsRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 16,
  },
  subtitle: {
    color: theme.background.white,
    marginHorizontal: 29,
    marginTop: 12,
    textAlign: 'center',
  },
  swipeContainer: {
    alignSelf: 'center',
    width: rt.screen.width - 32,
  },
  thumb: {
    height: 16,
    width: 16,
  },
  title: {
    color: theme.background.white,
    marginHorizontal: 60,
    marginTop: 16,
    textAlign: 'center',
  },
}));
