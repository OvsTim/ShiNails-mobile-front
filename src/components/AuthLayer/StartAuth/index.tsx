import {FC} from 'react';
import {Image, ImageBackground, Platform} from 'react-native';
import {StaticScreenProps} from '@react-navigation/core';
import {useNavigation} from '@react-navigation/native';
import {BlurView} from '@sbaiahmed1/react-native-blur';
import {Button, Text} from 'common/components';
import {useTranslation} from 'react-i18next';
import {SystemBars} from 'react-native-edge-to-edge';
import {StyleSheet, withUnistyles} from 'react-native-unistyles';
import SwipeButton from 'rn-swipe-button';
import images from '../../../assets/images';
type Props = StaticScreenProps<undefined>;
const UniSwipeButton = withUnistyles(SwipeButton);
const StartAuth: FC<Props> = () => {
  const {t} = useTranslation(['startAuth']);
  const navigation = useNavigation();
  return (
    <ImageBackground style={styles.container} source={images.auth_background}>
      <BlurView
        blurType={'systemUltraThinMaterialDark'}
        blurAmount={30}
        style={styles.blurView}>
        <Image style={styles.logo} source={images.logo_white} />
        <Text style={styles.title} font={'I22Semibold'}>
          {t('startAuth:title')}
        </Text>
        <Text style={styles.subtitle} font={'I14'}>
          {t('startAuth:subtitle')}
        </Text>
        <UniSwipeButton
          resetAfterSuccessAnimDelay={0}
          shouldResetAfterSuccess
          onSwipeSuccess={() => navigation.navigate('SignUpPager')}
          railBorderColor={'transparent'}
          railFillBorderColor={'transparent'}
          thumbIconBorderColor={'transparent'}
          thumbIconHeight={44}
          uniProps={(theme, _rt) => ({
            railBackgroundColor: theme.background.white,
            railFillBackgroundColor: theme.background.green,
            thumbIconBackgroundColor: theme.background.green,
          })}
          titleComponent={() => (
            <Text style={styles.continueText} font={'I14'}>
              {t('startAuth:continue')}
            </Text>
          )}
          thumbIconComponent={() => (
            <Image style={styles.thumb} source={images.arrow} />
          )}
          containerStyles={styles.swipeContainer}
        />
        <Button
          style={styles.skip}
          text={t('startAuth:skip')}
          onPress={() => navigation.navigate('Login')}
        />
      </BlurView>
      <SystemBars style={'light'} />
    </ImageBackground>
  );
};

export default StartAuth;
const styles = StyleSheet.create((theme, rt) => ({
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
  },
  continueText: {
    color: theme.background.green,
  },
  logo: {
    alignSelf: 'center',
    height: 54,
    marginTop: 16,
    width: 54,
  },
  skip: {
    marginBottom:
      Platform.OS === 'ios' ? rt.insets.bottom + 32 : rt.insets.bottom + 16,
    marginHorizontal: 16,
    width: rt.screen.width - 32,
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
