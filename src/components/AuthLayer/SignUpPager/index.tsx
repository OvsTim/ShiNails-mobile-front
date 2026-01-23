import {FC, useRef, useState} from 'react';
import {ImageBackground, TouchableOpacity, View} from 'react-native';
import {StaticScreenProps} from '@react-navigation/core';
import {BlurView} from '@sbaiahmed1/react-native-blur';

import PageIndicator from 'AuthLayer/SignUpPager/PageIndicator.tsx';
import {Button, Text, TextInput, Wrapper} from 'common/components';
import {useKeyboard} from 'hooks';
import {useTranslation} from 'react-i18next';
import PagerView from 'react-native-pager-view';
import {StyleSheet} from 'react-native-unistyles';
import images from '../../../assets/images';
import Apple from '../../../assets/svg/Apple.tsx';
import CheckWhiteOn from '../../../assets/svg/CheckWhiteOn.tsx';
import Google from '../../../assets/svg/Google.tsx';

type Props = StaticScreenProps<undefined>;

const SignUpPager: FC<Props> = () => {
  const {t} = useTranslation(['signUp']);
  const {height: keyboardHeight} = useKeyboard();
  const [page, setPage] = useState(0);
  const pagerRef = useRef<PagerView>(null);

  return (
    <Wrapper style={styles.container}>
      <ImageBackground style={styles.container} source={images.auth_background}>
        <PagerView
          ref={pagerRef}
          onPageSelected={event => {
            setPage(event.nativeEvent.position);
          }}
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
                  containerStyle={[styles.input, styles.mt16]}
                  placeholder={t('signUp:enterFullName')}
                />
                <Button
                  style={[styles.button, styles.mt10]}
                  text={t('signUp:createAccount')}
                />
                <TouchableOpacity style={[styles.rowConsent, styles.mt16]}>
                  <CheckWhiteOn />
                  <Text style={styles.consentText} font={'I14Semibold'}>
                    {t('signUp:iAgree')}
                  </Text>
                </TouchableOpacity>
                <View style={[styles.orRow, styles.mt16]}>
                  <View style={styles.divider} />
                  <Text style={styles.orText} font={'I14'}>
                    {t('signUp:or')}
                  </Text>
                  <View style={styles.divider} />
                </View>
                <View style={[styles.socialsRow, styles.mt16]}>
                  <TouchableOpacity>
                    <Google />
                  </TouchableOpacity>
                  <TouchableOpacity>
                    <Apple />
                  </TouchableOpacity>
                </View>
                <View style={[styles.alreadyRow, styles.mt16]}>
                  <Text style={styles.alreadyText} font={'I14'}>
                    {t('signUp:alreadyRegistered')}
                  </Text>
                  <TouchableOpacity>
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
                <View style={[styles.rowContactSelector, styles.mt16]}>
                  <TouchableOpacity>
                    <Text style={styles.phoneEmailActive} font={'I14'}>
                      {t('signUp:phone')}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity>
                    <Text style={styles.phoneEmailInactive} font={'I14'}>
                      {t('signUp:email')}
                    </Text>
                  </TouchableOpacity>
                </View>
                <TextInput
                  containerStyle={[styles.input, styles.mt16]}
                  placeholder={t('signUp:enterPhone')}
                />
                <Button
                  style={[styles.button, styles.mt10]}
                  text={t('signUp:getCode')}
                />
                <View style={[styles.orRow, styles.mt16]}>
                  <View style={styles.divider} />
                  <Text style={styles.orText} font={'I14'}>
                    {t('signUp:or')}
                  </Text>
                  <View style={styles.divider} />
                </View>
                <View style={[styles.socialsRow, styles.mt16]}>
                  <TouchableOpacity>
                    <Google />
                  </TouchableOpacity>
                  <TouchableOpacity>
                    <Apple />
                  </TouchableOpacity>
                </View>
                <View style={[styles.alreadyRow, styles.mt16]}>
                  <Text style={styles.alreadyText} font={'I14'}>
                    {t('signUp:alreadyRegistered')}
                  </Text>
                  <TouchableOpacity>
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
                  containerStyle={[styles.input, styles.mt16]}
                  placeholder={t('signUp:enterVerificationCode')}
                />
                <Button
                  style={[styles.button, styles.mt10]}
                  text={t('signUp:confirm')}
                />
                <View style={[styles.alreadyRow, styles.mt16]}>
                  <Text style={styles.alreadyText} font={'I14'}>
                    {t('signUp:resendCodeIn')}
                  </Text>
                  <TouchableOpacity>
                    <Text style={styles.loginText} font={'I14'}>
                      {'0:59'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </BlurView>
          </View>
          <View style={styles.page} key="4">
            <BlurView
              blurType={'systemUltraThinMaterialDark'}
              blurAmount={30}
              type={'ultra-thin-material-dark'}
              style={[styles.blurView, {marginBottom: keyboardHeight}]}>
              <View style={styles.blurInnerView}>
                <Text style={styles.title} font={'I20'}>
                  {t('signUp:createPasswordTitle')}
                </Text>
                <Text style={styles.subtitle} font={'I14'}>
                  {t('signUp:createPasswordCaption')}
                </Text>
                <TextInput
                  type={'password'}
                  containerStyle={[styles.input, styles.mt16]}
                  placeholder={t('signUp:createPassword')}
                />
                <TextInput
                  type={'password'}
                  containerStyle={[styles.input, styles.mt10]}
                  placeholder={t('signUp:repeatPassword')}
                />
                <Button
                  style={[styles.button, styles.mt10]}
                  text={t('completeRegistration')}
                />
              </View>
            </BlurView>
          </View>
        </PagerView>
        <PageIndicator
          page={page}
          size={4}
          containerStyle={styles.indicatorContainer}
        />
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
  indicatorContainer: {
    alignContent: 'center',
    position: 'absolute',
    top: rt.insets.top + 16,
  },
  input: {
    marginHorizontal: 16,
  },
  loginText: {color: theme.background.white},
  pagerView: {
    flex: 1,
  },
  mt10: {marginTop: 10},
  page: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'flex-end',
  },
  mt16: {marginTop: 16},
  orRow: {alignItems: 'center', flexDirection: 'row', gap: 12},

  orText: {
    color: theme.background.white,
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
