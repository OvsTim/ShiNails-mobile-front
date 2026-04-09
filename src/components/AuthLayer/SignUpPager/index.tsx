import {FC} from 'react';
import {ImageBackground, TouchableOpacity, View} from 'react-native';
import {StaticScreenProps} from '@react-navigation/core';
import {useNavigation} from '@react-navigation/native';
import {BlurView} from '@sbaiahmed1/react-native-blur';

import useSignUpPagerController from 'AuthLayer/SignUpPager/controller.tsx';
import PageIndicator from 'AuthLayer/SignUpPager/PageIndicator.tsx';
import {Button, Text, TextInput, Wrapper} from 'common/components';
import {useKeyboard} from 'hooks';
import {useTranslation} from 'react-i18next';
import PagerView from 'react-native-pager-view';
import {StyleSheet} from 'react-native-unistyles';
import {validateEmail} from 'utils/textUtils.ts';
import images from '../../../assets/images';
import Apple from '../../../assets/svg/Apple.tsx';
import CheckWhiteOff from '../../../assets/svg/CheckWhiteOff.tsx';
import CheckWhiteOn from '../../../assets/svg/CheckWhiteOn.tsx';
import Google from '../../../assets/svg/Google.tsx';

type Props = StaticScreenProps<undefined>;

const SignUpPager: FC<Props> = () => {
  const {t} = useTranslation(['signUp']);
  const {height: keyboardHeight} = useKeyboard();
  const navigation = useNavigation();
  const controller = useSignUpPagerController();

  return (
    <Wrapper style={styles.container}>
      <ImageBackground style={styles.container} source={images.auth_background}>
        <PagerView
          ref={controller.pagerRef}
          onPageSelected={event => {
            controller.setPage(event.nativeEvent.position);
          }}
          scrollEnabled={false}
          style={styles.pagerView}
          initialPage={0}>
          <View style={styles.page} key="1">
            <BlurView
              blurType={'systemUltraThinMaterialDark'}
              blurAmount={30}
              style={[styles.blurView, {marginBottom: keyboardHeight}]}>
              <View style={styles.blurInnerView}>
                <Text style={styles.title} font={'I20'}>
                  {t('signUp:signUp')}
                </Text>
                <Text style={styles.subtitle} font={'I14'}>
                  {t('signUp:createAccountCaption')}
                </Text>
                <TextInput
                  textContentType={'name'}
                  value={controller.registerName}
                  onChangeText={controller.setRegisterName}
                  containerStyle={[styles.input, styles.mt16]}
                  placeholder={t('signUp:enterFullName')}
                />
                <Button
                  disabled={
                    !controller.registerName || !controller.consentApply
                  }
                  onPress={controller.onCreateAccountPressed}
                  style={[styles.button, styles.mt10]}
                  text={t('signUp:createAccount')}
                />
                <TouchableOpacity
                  onPress={() =>
                    controller.setConsentApply(prevState => !prevState)
                  }
                  style={[styles.rowConsent, styles.mt16]}>
                  {controller.consentApply ? (
                    <CheckWhiteOn />
                  ) : (
                    <CheckWhiteOff />
                  )}
                  <Text style={styles.consentText} font={'I14Semibold'}>
                    {t('signUp:iAgree')}
                  </Text>
                </TouchableOpacity>
                {controller.errorSocial ? (
                  <Text font={'I12'} style={styles.errorText}>
                    {controller.errorSocial}
                  </Text>
                ) : null}
                <View style={[styles.orRow, styles.mt16]}>
                  <View style={styles.divider} />
                  <Text style={styles.orText} font={'I14'}>
                    {t('signUp:or')}
                  </Text>
                  <View style={styles.divider} />
                </View>
                <View style={[styles.socialsRow, styles.mt16]}>
                  {controller.googleSupported ? (
                    <TouchableOpacity onPress={controller.onGooglePressed}>
                      <Google />
                    </TouchableOpacity>
                  ) : null}
                  {controller.appleSupported ? (
                    <TouchableOpacity onPress={controller.onApplePressed}>
                      <Apple />
                    </TouchableOpacity>
                  ) : null}
                </View>
                <View style={[styles.alreadyRow, styles.mt16]}>
                  <Text style={styles.alreadyText} font={'I14'}>
                    {t('signUp:alreadyRegistered')}
                  </Text>
                  <TouchableOpacity
                    onPress={() => navigation.navigate('Login')}>
                    <Text style={styles.loginText} font={'I14'}>
                      {t('signUp:login')}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </BlurView>
          </View>
          <View style={styles.page} key="2">
            <BlurView
              blurType={'systemUltraThinMaterialDark'}
              blurAmount={30}
              style={[styles.blurView, {marginBottom: keyboardHeight}]}>
              <View style={styles.blurInnerView}>
                <Text style={styles.title} font={'I20'}>
                  {t('signUp:signUp')}
                </Text>
                <Text style={styles.subtitle} font={'I14'}>
                  {t('signUp:chooseWhichInformation')}
                </Text>
                {/*<View style={[styles.rowContactSelector, styles.mt16]}>*/}
                {/*  <TouchableOpacity*/}
                {/*    onPress={() => controller.setCreditalType('phone')}>*/}
                {/*    <Text*/}
                {/*      style={*/}
                {/*        controller.creditalType === 'phone'*/}
                {/*          ? styles.phoneEmailActive*/}
                {/*          : styles.phoneEmailInactive*/}
                {/*      }*/}
                {/*      font={'I14'}>*/}
                {/*      {t('signUp:phone')}*/}
                {/*    </Text>*/}
                {/*  </TouchableOpacity>*/}
                {/*  <TouchableOpacity*/}
                {/*    onPress={() => controller.setCreditalType('email')}>*/}
                {/*    <Text*/}
                {/*      style={*/}
                {/*        controller.creditalType === 'email'*/}
                {/*          ? styles.phoneEmailActive*/}
                {/*          : styles.phoneEmailInactive*/}
                {/*      }*/}
                {/*      font={'I14'}>*/}
                {/*      {t('signUp:email')}*/}
                {/*    </Text>*/}
                {/*  </TouchableOpacity>*/}
                {/*</View>*/}
                <TextInput
                  textContentType={
                    controller.creditalType === 'phone'
                      ? 'telephoneNumber'
                      : 'emailAddress'
                  }
                  keyboardType={
                    controller.creditalType === 'phone'
                      ? 'phone-pad'
                      : 'email-address'
                  }
                  value={
                    controller.creditalType === 'phone'
                      ? controller.registerPhone
                      : controller.registerEmail
                  }
                  onChangeText={
                    controller.creditalType === 'phone'
                      ? controller.setRegisterPhone
                      : controller.setRegisterEmail
                  }
                  containerStyle={[styles.input, styles.mt16]}
                  placeholder={
                    controller.creditalType === 'phone'
                      ? t('signUp:enterPhone')
                      : t('signUp:enterEmail')
                  }
                />
                <Button
                  onPress={controller.onSendCodePressed}
                  disabled={
                    (controller.creditalType === 'phone' &&
                      !controller.registerPhone) ||
                    (controller.creditalType === 'email' &&
                      !validateEmail(controller.registerEmail))
                  }
                  loading={controller.loadingType === 'getCode'}
                  style={[styles.button, styles.mt10]}
                  text={t('signUp:getCode')}
                />
                {controller.errorCredentials ? (
                  <Text font={'I12'} style={styles.errorText}>
                    {controller.errorCredentials}
                  </Text>
                ) : null}
                <View style={[styles.orRow, styles.mt16]}>
                  <View style={styles.divider} />
                  <Text style={styles.orText} font={'I14'}>
                    {t('signUp:or')}
                  </Text>
                  <View style={styles.divider} />
                </View>
                <View style={[styles.socialsRow, styles.mt16]}>
                  <TouchableOpacity onPress={controller.onGooglePressed}>
                    <Google />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={controller.onApplePressed}>
                    <Apple />
                  </TouchableOpacity>
                </View>
                <View style={[styles.alreadyRow, styles.mt16]}>
                  <Text style={styles.alreadyText} font={'I14'}>
                    {t('signUp:alreadyRegistered')}
                  </Text>
                  <TouchableOpacity
                    onPress={() => navigation.navigate('Login')}>
                    <Text style={styles.loginText} font={'I14'}>
                      {t('signUp:login')}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </BlurView>
          </View>
          <View style={styles.page} key="3">
            <BlurView
              blurType={'systemUltraThinMaterialDark'}
              blurAmount={30}
              style={[styles.blurView, {marginBottom: keyboardHeight}]}>
              <View style={styles.blurInnerView}>
                <Text style={styles.title} font={'I20'}>
                  {t('signUp:verificationCodeTitle')}
                </Text>
                <Text style={styles.subtitle} font={'I14'}>
                  {t('signUp:verificationCodeCaption')}
                </Text>
                <TextInput
                  value={controller.verificationCode}
                  onChangeText={controller.setVerificationCode}
                  keyboardType={'numeric'}
                  textContentType={'oneTimeCode'}
                  containerStyle={[styles.input, styles.mt16]}
                  placeholder={t('signUp:enterVerificationCode')}
                />
                <Button
                  onPress={controller.onConfirmCodePressed}
                  disabled={controller.verificationCode.length < 6}
                  loading={controller.loadingType === 'confirmCode'}
                  style={[styles.button, styles.mt10]}
                  text={t('signUp:confirm')}
                />
                {controller.errorCode ? (
                  <Text font={'I12'} style={styles.errorText}>
                    {controller.errorCode}
                  </Text>
                ) : null}
                {controller.isRunning ? (
                  <View style={[styles.alreadyRow, styles.mt16]}>
                    <Text style={styles.alreadyText} font={'I14'}>
                      {t('signUp:resendCodeIn')}
                    </Text>
                    <TouchableOpacity>
                      <Text style={styles.loginText} font={'I14'}>
                        {controller.timeString}
                      </Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <Button
                    text={t('signUp:resend')}
                    style={[styles.button, styles.mt10]}
                    onPress={controller.onResendCodePressed}
                  />
                )}
              </View>
            </BlurView>
          </View>
          <View style={styles.page} key="4">
            <BlurView
              blurType={'systemUltraThinMaterialDark'}
              blurAmount={30}
              style={[styles.blurView, {marginBottom: keyboardHeight}]}>
              <View style={styles.blurInnerView}>
                <Text style={styles.title} font={'I20'}>
                  {t('signUp:createPasswordTitle')}
                </Text>
                <Text style={styles.subtitle} font={'I14'}>
                  {t('signUp:createPasswordCaption')}
                </Text>
                <TextInput
                  value={controller.password}
                  onChangeText={controller.setPassword}
                  type={'password'}
                  containerStyle={[styles.input, styles.mt16]}
                  placeholder={t('signUp:createPassword')}
                />
                <TextInput
                  value={controller.repeatPassword}
                  onChangeText={controller.setRepeatPassword}
                  type={'password'}
                  containerStyle={[styles.input, styles.mt10]}
                  placeholder={t('signUp:repeatPassword')}
                />
                <Button
                  loading={controller.loadingType === 'setPassword'}
                  onPress={controller.onPasswordSet}
                  disabled={
                    !controller.repeatPassword ||
                    !controller.password ||
                    controller.password !== controller.repeatPassword
                  }
                  style={[styles.button, styles.mt10]}
                  text={t('completeRegistration')}
                />
              </View>
            </BlurView>
          </View>
        </PagerView>
        <PageIndicator
          page={controller.page}
          size={4}
          containerStyle={styles.indicatorContainer}
        />
        <TouchableOpacity
          style={styles.skipTouchable}
          onPress={controller.signInAnon}>
          <Text font={'I12'} style={styles.skipText}>
            {t('signUp:skip')}
          </Text>
        </TouchableOpacity>
      </ImageBackground>
    </Wrapper>
  );
};

export default SignUpPager;
const styles = StyleSheet.create((theme, rt) => ({
  alreadyRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  alreadyText: {color: theme.background.white, opacity: 0.54},
  blurInnerView: {
    alignItems: 'center',
    marginBottom: rt.insets.bottom,
    width: '100%',
  },
  blurView: {
    alignItems: 'center',
    borderTopEndRadius: 20,

    borderTopStartRadius: 20,

    width: '100%',
  },
  button: {
    width: rt.screen.width - 32,
  },
  consentText: {
    color: theme.background.white,
    textAlign: 'center',
    width: '50%',
  },
  container: {
    flex: 1,
    justifyContent: 'flex-end',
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
  },
  indicatorContainer: {
    alignContent: 'center',
    position: 'absolute',
    top: rt.insets.top + 16,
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
  page: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'flex-end',
  },
  pagerView: {
    flex: 1,
  },

  phoneEmailActive: {color: theme.background.white},
  phoneEmailInactive: {color: theme.background.white, opacity: 0.54},
  rowConsent: {
    flexDirection: 'row',
  },
  rowContactSelector: {
    flexDirection: 'row',
    gap: 12,
  },
  skipText: {color: theme.text.green},
  skipTouchable: {
    backgroundColor: theme.background.white,
    borderRadius: 10,
    paddingHorizontal: 7,
    paddingVertical: 4.5,
    position: 'absolute',
    right: 16,
    top: rt.insets.top + 26,
  },
  socialsRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 16,
  },
  subtitle: {
    color: theme.background.white,
    marginHorizontal: 30,
    marginTop: 12,
    textAlign: 'center',
  },
  title: {color: theme.background.white, marginTop: 16, textAlign: 'center'},
}));
