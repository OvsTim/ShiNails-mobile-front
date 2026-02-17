import {FC} from 'react';
import {ImageBackground, Platform, View} from 'react-native';
import {StaticScreenProps} from '@react-navigation/core';
import {useNavigation} from '@react-navigation/native';
import {BlurView} from '@sbaiahmed1/react-native-blur';
import useResetNewPasswordController from 'AuthLayer/ResetNewPassword/controller.tsx';
import {Button, Text, TextInput, Wrapper} from 'common/components';
import {useKeyboard} from 'hooks';
import {RootStackParamList} from 'navigation/Navigator.tsx';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import images from '../../../assets/images';

type Props = StaticScreenProps<RootStackParamList['ResetNewPassword']>;
const ResetNewPassword: FC<Props> = ({route}: Props) => {
  const {t} = useTranslation(['signUp']);
  const navigation = useNavigation();
  const {height: keyboardHeight} = useKeyboard();
  const controller = useResetNewPasswordController(route.params);

  return (
    <Wrapper style={styles.container}>
      <ImageBackground
        style={styles.container}
        source={images.auth_background_2}>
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
              type={'password'}
              value={controller.newPassword}
              onChangeText={controller.setNewPassword}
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
              loading={controller.loading}
              onPress={controller.onConfirm}
              style={[styles.button, styles.mt10]}
              text={t('signUp:saveAndLogin')}
            />
          </View>
        </BlurView>
      </ImageBackground>
    </Wrapper>
  );
};

export default ResetNewPassword;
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
    button: {
      width: rt.screen.width - 32,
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
