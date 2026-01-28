import {FC} from 'react';
import {I18nManager, TouchableOpacity, View} from 'react-native';
import {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import storage, {APP_SETTINGS} from 'appRedux/storage';
import {Text} from 'common/components';
import TabHint from 'navigation/TabHint.tsx';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import {restartApp} from 'utils/restart';
import Ar from '../../../assets/svg/Ar.tsx';
import ChewroneLeft from '../../../assets/svg/ChewroneLeft.tsx';
import En from '../../../assets/svg/En.tsx';
import Sun from '../../../assets/svg/Sun.tsx';

const Profile: FC<BottomTabScreenProps<{}>> = () => {
  const {t, i18n} = useTranslation(['profile']);

  const changeLang = () => {
    if (i18n.language === 'en') {
      i18n.changeLanguage('ar');
      storage.set(APP_SETTINGS.lang, 'ar');
      if (!I18nManager.isRTL) {
        I18nManager.forceRTL(true);
        setTimeout(restartApp, 200);
      }
    } else {
      i18n.changeLanguage('en');
      storage.set(APP_SETTINGS.lang, 'en');
      if (I18nManager.isRTL) {
        I18nManager.forceRTL(false);
        setTimeout(restartApp, 200);
      }
    }

  };

  const renderHeader = () => {
    return (
      <View style={styles.header}>
        <Text style={styles.welcome} font={'I14'}>
          {t('profile:welcome')}
        </Text>
        <Sun />
        <TouchableOpacity onPress={changeLang} style={styles.langTouchable}>
          {i18n.language === 'ar' ? <Ar /> : <En />}
          <ChewroneLeft style={styles.arrow} />
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <>
      <View style={styles.container}>
        <Text font={'I20'}>{'ProfileScreen'}</Text>
        {renderHeader()}
      </View>
      <TabHint index={2} />
    </>
  );
};

export default Profile;

const styles = StyleSheet.create((theme, rt) => ({
  arrow: {
    transform: [{rotate: '270deg'}],
  },
  container: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  header: {
    alignSelf: 'center',
    backgroundColor: theme.background.white,
    borderBottomEndRadius: 20,
    borderBottomStartRadius: 20,
    flexDirection: 'row',
    gap: 10,
    paddingBottom: 16,
    paddingHorizontal: 16,
    paddingTop: rt.insets.top + 16,
    position: 'absolute',
    top: 0,
    width: '100%',
  },
  langTouchable: {
    alignItems: 'center',
    bottom: 16,
    flexDirection: 'row',
    gap: 8,
    position: 'absolute',
    right: 16,
  },
  welcome: {
    color: theme.text.green,
  },
}));
