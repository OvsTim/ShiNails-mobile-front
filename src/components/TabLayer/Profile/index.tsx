import {FC, useCallback, useRef, useState} from 'react';
import {
  I18nManager,
  RefreshControl,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';
import {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import {
  useFocusEffect,
  useNavigation,
  useScrollToTop,
} from '@react-navigation/native';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {selectUser, selectUserPersonal} from 'appRedux/selectors/profile';
import storage, {APP_SETTINGS, AUTH_SETTINGS} from 'appRedux/storage';
import {
  authLogoutRequest,
  deleteUserProfileRequest,
  getUserProfileRequest,
  postUserLanguageRequest,
} from 'appRedux/thunks';
import {Button, DialogView, Text} from 'common/components';
import dayjs from 'dayjs';
import TabHint from 'navigation/TabHint.tsx';
import {useTranslation} from 'react-i18next';
import {getVersion} from 'react-native-device-info';
import {StyleSheet} from 'react-native-unistyles';
import {restartApp} from 'utils/restart';
import Ar from '../../../assets/svg/Ar.tsx';
import Card from '../../../assets/svg/Card.tsx';
import ChewroneLeft from '../../../assets/svg/ChewroneLeft.tsx';
import ChewroneLeftWhite from '../../../assets/svg/ChewroneLeftWhite.tsx';
import En from '../../../assets/svg/En.tsx';
import Location from '../../../assets/svg/Location.tsx';
import NotificationIcon from '../../../assets/svg/NotificationIcon.tsx';
import Sun from '../../../assets/svg/Sun.tsx';
import Time from '../../../assets/svg/Time.tsx';
const Profile: FC<BottomTabScreenProps<{}>> = () => {
  const {t, i18n} = useTranslation(['profile']);
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const scrollRef = useRef<ScrollView>(null);
  useScrollToTop(scrollRef);
  const [refreshing, setRefreshing] = useState(false);
  const [deleteAccountModalVisible, setDeleteAccountModalVisible] =
    useState(false);
  const user = useAppSelector(selectUser);
  const userPersonal = useAppSelector(selectUserPersonal);

  useFocusEffect(
    useCallback(() => {
      if (storage.getString(AUTH_SETTINGS.ACCESS_TOKEN)) {
        dispatch(getUserProfileRequest());
      }
    }, [dispatch]),
  );

  const changeLang = useCallback(() => {
    const nextLang = i18n.language === 'en' ? 'ar' : 'en';
    i18n.changeLanguage(nextLang);
    storage.set(APP_SETTINGS.lang, nextLang);
    dayjs.locale(nextLang);
    I18nManager.forceRTL(nextLang === 'ar');

    if (user?.id) {
      dispatch(postUserLanguageRequest(nextLang));
    }

    // Delay restart so MMKV has time to persist before process exit (avoids first reload showing previous lang)
    setTimeout(restartApp, 300);
  }, [i18n, dispatch, user]);

  const logout = () => {
    dispatch(authLogoutRequest());
  };

  const onConfirmDeleteAccount = () => {
    setDeleteAccountModalVisible(false);
    dispatch(deleteUserProfileRequest());
  };

  const onCloseDeleteAccountModal = () => {
    setDeleteAccountModalVisible(false);
  };

  const onRefresh = () => {
    if (refreshing) return;
    if (!storage.getString(AUTH_SETTINGS.ACCESS_TOKEN)) {
      return;
    }

    setRefreshing(true);
    dispatch(getUserProfileRequest())
      .then(_ => {})
      .catch(er => console.log(er))
      .finally(() => setRefreshing(false));
  };

  const renderHeader = () => {
    return (
      <View style={styles.header}>
        <Text style={styles.welcome} font={'I14'}>
          {t('profile:welcome') + ', ' + userPersonal.name + '!'}
        </Text>
        <Sun />
        <TouchableOpacity onPress={changeLang} style={styles.langTouchable}>
          {i18n.language === 'ar' ? <Ar /> : <En />}
          <ChewroneLeft style={styles.arrow} />
        </TouchableOpacity>
      </View>
    );
  };

  const renderMenuItem = (
    icon: React.ReactNode,
    text: string,
    onPress?: () => void,
  ) => {
    return (
      <TouchableOpacity
        style={styles.menuTouchable}
        onPress={onPress}
        activeOpacity={0.7}>
        <View style={I18nManager.isRTL ? styles.transform : {}}>{icon}</View>
        <Text font={'I14Semibold'}>{text}</Text>
        <ChewroneLeft
          style={I18nManager.isRTL ? styles.arrowMenuRtl : styles.arrowMenu}
        />
      </TouchableOpacity>
    );
  };

  const renderUserCard = () => {
    return (
      <TouchableOpacity
        style={styles.userCard}
        onPress={() => navigation.navigate('YourAccount')}>
        <View style={styles.usernameRow}>
          <Text style={styles.userTitle} font={'I14Semibold'}>
            {userPersonal.name}
          </Text>
          <ChewroneLeftWhite
            style={
              I18nManager.isRTL ? styles.arrowUserCardRtl : styles.arrowUserCard
            }
          />
        </View>
        {userPersonal.email ? (
          <Text style={styles.userSubtitle} font={'I12'}>
            {userPersonal.email}
          </Text>
        ) : null}
        {userPersonal.phone ? (
          <Text style={styles.userSubtitle} font={'I12'}>
            {userPersonal.phone}
          </Text>
        ) : null}
      </TouchableOpacity>
    );
  };

  const renderAnonymous = () => {
    return (
      <View style={styles.anonView}>
        <Text font={'I20'} style={styles.anonTitle}>
          {t('profile:signTitle')}
        </Text>
        <Text font={'I14'} style={styles.anonSubtitle}>
          {t('profile:signSubtitle')}
        </Text>
        <Button
          onPress={logout}
          style={styles.createAccount}
          text={t('profile:createAccount')}
        />
      </View>
    );
  };

  return (
    <>
      {!user?.id ? (
        renderAnonymous()
      ) : (
        <ScrollView
          ref={scrollRef}
          refreshControl={
            <RefreshControl
              progressViewOffset={100}
              refreshing={refreshing}
              onRefresh={onRefresh}
            />
          }
          contentContainerStyle={styles.container}>
          {renderHeader()}
          {userPersonal.id ? renderUserCard() : null}
          {renderMenuItem(<Time />, t('profile:visitHistory'), () =>
            navigation.navigate('History'),
          )}
          {renderMenuItem(<Card />, t('profile:paymentMethods'), () =>
            navigation.navigate('PaymentMethods'),
          )}
          {renderMenuItem(<Location />, t('profile:yourAddress'), () =>
            navigation.navigate('Addresses'),
          )}
          {renderMenuItem(
            <NotificationIcon />,
            t('profile:notifications'),
            () => navigation.navigate('Notifications'),
          )}
          {renderMenuItem(<Time />, t('profile:giftCards'), () =>
            navigation.navigate('UserGiftCards'),
          )}
          <TouchableOpacity style={styles.logout} onPress={logout}>
            <Text style={styles.logoutTxt} font={'I14Semibold'} color={'green'}>
              {t('profile:logOut')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.logout}
            onPress={() => setDeleteAccountModalVisible(true)}>
            <Text style={styles.logoutTxt} font={'I14Semibold'} color={'red'}>
              {t('profile:deleteAccount')}
            </Text>
          </TouchableOpacity>
          <Text font={'I12'}>{t('profile:version') + ': ' + getVersion()}</Text>
          <DialogView
            isVisible={deleteAccountModalVisible}
            modalStyle={{}}
            onBackButtonPress={onCloseDeleteAccountModal}
            onBackdropPress={onCloseDeleteAccountModal}
            onSwipeComplete={onCloseDeleteAccountModal}
            onModalHide={onCloseDeleteAccountModal}>
            <View style={styles.modalContainer}>
              <Text style={styles.modalTitle} font={'I20'} color={'green'}>
                {t('profile:deleteAccountConfirmTitle')}
              </Text>
              <Text
                style={styles.modalSubtitle}
                font={'I14'}
                color={'brownGrey'}>
                {t('profile:deleteAccountConfirmSubtitle')}
              </Text>
              <View style={styles.modalButtons}>
                <Button
                  onPress={onConfirmDeleteAccount}
                  style={styles.modalButton}
                  variant="outline"
                  text={t('profile:deleteAccountYes')}
                />
                <Button
                  onPress={onCloseDeleteAccountModal}
                  style={styles.modalButton}
                  variant="outline"
                  text={t('profile:deleteAccountNo')}
                />
              </View>
            </View>
          </DialogView>
        </ScrollView>
      )}
      <TabHint index={2} />
    </>
  );
};

export default Profile;

const styles = StyleSheet.create((theme, rt) => ({
  anonSubtitle: {
    color: theme.text.brownGrey,
    marginBottom: 20,
    marginTop: 16,
    marginVertical: 64,
    textAlign: 'center',
  },
  anonTitle: {color: theme.text.green, textAlign: 'center'},
  anonView: {alignItems: 'center', flex: 1, justifyContent: 'center'},
  arrow: {
    transform: [{rotate: '270deg'}],
  },
  arrowMenu: {
    position: 'absolute',
    right: 16,
    transform: [{rotate: '180deg'}],
  },
  arrowMenuRtl: {
    position: 'absolute',
    right: 16,
  },
  arrowUserCard: {
    transform: [{rotate: '180deg'}],
  },
  arrowUserCardRtl: {},
  container: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'flex-start',
    paddingBottom: rt.insets.bottom + 16,
    paddingTop: rt.insets.top + 64,
  },
  createAccount: {
    paddingHorizontal: 16,
    width: '100%',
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
  logout: {
    paddingBottom: 11,
    paddingTop: 28,
  },
  logoutTxt: {},
  menuInnerView: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  menuTouchable: {
    alignItems: 'center',
    backgroundColor: theme.background.white,
    borderRadius: 20,
    flexDirection: 'row',
    gap: 10,
    marginVertical: 5,
    padding: 16,
    width: rt.screen.width - 32,
  },
  menuTouchableRotate: {
    alignItems: 'center',
    backgroundColor: theme.background.white,
    borderRadius: 20,
    flexDirection: 'row',
    gap: 10,
    marginVertical: 5,
    padding: 16,
    width: rt.screen.width - 32,
  },
  modalButton: {
    flex: 1,
  },
  modalButtons: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    gap: 10,
  },
  modalContainer: {
    alignItems: 'center',
    backgroundColor: theme.background.white,
    borderRadius: 20,
    gap: 16,
    padding: 16,
    width: rt.screen.width - 32,
  },
  modalSubtitle: {
    textAlign: 'center',
  },
  modalTitle: {
    textAlign: 'center',
  },
  transform: {
    transform: [{rotateY: '180deg'}],
  },
  userCard: {
    backgroundColor: theme.background.green,
    borderRadius: 20,
    gap: 8,
    marginBottom: 11,
    padding: 16,
    width: rt.screen.width - 32,
  },
  userSubtitle: {
    color: theme.background.white,
  },
  userTitle: {
    color: theme.background.white,
  },
  usernameRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  versionTxt: {
    color: theme.text.brownGrey,
  },
  welcome: {
    color: theme.text.green,
  },
}));
