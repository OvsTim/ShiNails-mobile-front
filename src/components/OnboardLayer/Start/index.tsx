import {FC} from 'react';
import {Image, View} from 'react-native';
import {StaticScreenProps} from '@react-navigation/core';
import {useNavigation} from '@react-navigation/native';
import {useAppDispatch} from 'appRedux';
import {setPassedOnboarding} from 'appRedux/UserDataSlice.ts';
import {Button, Text} from 'common/components';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import images from '../../../assets/images';

type Props = StaticScreenProps<undefined>;

const Start: FC<Props> = () => {
  const {t} = useTranslation(['start']);
  const navigation = useNavigation();
  const dispatch = useAppDispatch();

  return (
    <View style={styles.container}>
      <Image source={images.logo} style={styles.logo} />
      <Text font={'I20'} style={styles.title}>
        {t('start:title')}
      </Text>
      <Text font={'I12'} style={styles.subtitle}>
        {t('start:subtitle')}
      </Text>
      <View style={styles.buttonsView}>
        <Button
          text={t('start:continue')}
          style={[styles.buttons, styles.continue]}
          onPress={() => navigation.navigate('Onboarding')}
        />
        <Button
          variant={'white'}
          text={t('start:skip')}
          style={[styles.buttons, styles.skip]}
          onPress={() => dispatch(setPassedOnboarding(true))}
        />
      </View>
    </View>
  );
};

export default Start;
const styles = StyleSheet.create((theme, rt) => ({
  buttons: {
    paddingHorizontal: 16,
    width: '100%',
  },
  buttonsView: {
    bottom: rt.insets.bottom + 20,
    position: 'absolute',
    width: '100%',
  },
  container: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  continue: {},
  logo: {
    height: 54,
    width: 54,
  },
  skip: {
    marginTop: 16,
  },
  subtitle: {
    color: theme.text.black,
    marginHorizontal: 16,
    marginTop: 12,
    textAlign: 'center',
  },
  title: {
    color: theme.text.green,
    marginHorizontal: 56,
    marginTop: 24,
    textAlign: 'center',
  },
}));
