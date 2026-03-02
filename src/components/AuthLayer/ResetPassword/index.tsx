import {FC} from 'react';
import {ImageBackground, Platform, TouchableOpacity, View} from 'react-native';
import {StaticScreenProps} from '@react-navigation/core';
import {useNavigation} from '@react-navigation/native';
import {BlurView} from '@sbaiahmed1/react-native-blur';
import useResetPasswordController from 'AuthLayer/ResetPassword/controller.tsx';
import {Button, Text, TextInput, Wrapper} from 'common/components';
import {useKeyboard} from 'hooks';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import {validateEmail} from 'utils/textUtils.ts';
import images from '../../../assets/images';
type Props = StaticScreenProps<undefined>;
const ResetPassword: FC<Props> = () => {
  const {t} = useTranslation(['resetPassword']);
  const navigation = useNavigation();
  const {height: keyboardHeight} = useKeyboard();
  const controller = useResetPasswordController();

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
              {t('resetPassword:title')}
            </Text>
            <Text style={styles.subtitle} font={'I14'}>
              {t('resetPassword:subtitle')}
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
            {/*      {t('resetPassword:phone')}*/}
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
            {/*      {t('resetPassword:email')}*/}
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
                  ? controller.resetPhone
                  : controller.resetEmail
              }
              onChangeText={
                controller.creditalType === 'phone'
                  ? controller.setResetPhone
                  : controller.setResetEmail
              }
              containerStyle={[styles.input, styles.mt16]}
              placeholder={
                controller.creditalType === 'phone'
                  ? t('resetPassword:confirmPhone')
                  : t('resetPassword:confirmEmail')
              }
            />
            <Button
              onPress={controller.onResetPressed}
              disabled={
                (controller.creditalType === 'phone' &&
                  !controller.resetPhone) ||
                (controller.creditalType === 'email' &&
                  !validateEmail(controller.resetEmail))
              }
              loading={controller.loading}
              style={[styles.skip, styles.mt10]}
              text={t('resetPassword:resetPassword')}
            />
            {controller.error ? (
              <Text font={'I12'} style={styles.errorText}>
                {controller.error}
              </Text>
            ) : null}
            <TouchableOpacity
              style={styles.bottomBtn}
              onPress={() => navigation.goBack()}>
              <Text style={styles.bottomText} font={'I14Semibold'}>
                {t('resetPassword:iRememberPassword')}
              </Text>
            </TouchableOpacity>
          </View>
        </BlurView>
      </ImageBackground>
    </Wrapper>
  );
};

export default ResetPassword;
const styles = StyleSheet.create((theme, rt) => {
  return {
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
    bottomBtn: {
      marginBottom:
        Platform.OS === 'ios' ? rt.insets.bottom + 32 : rt.insets.bottom + 16,

      marginTop: 16,
    },
    bottomText: {
      color: theme.background.white,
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
    phoneEmailActive: {color: theme.background.white},
    phoneEmailInactive: {color: theme.background.white, opacity: 0.54},
    rowContactSelector: {
      flexDirection: 'row',
      gap: 12,
    },
    skip: {
      marginHorizontal: 16,
      width: rt.screen.width - 32,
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
  };
});
