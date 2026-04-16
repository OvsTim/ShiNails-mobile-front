import {FC, useRef} from 'react';
import {
  FlatList,
  I18nManager,
  ImageBackground,
  RefreshControl,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';
import {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import {
  StackActions,
  useNavigation,
  useScrollToTop,
} from '@react-navigation/native';
import {BlurView} from '@sbaiahmed1/react-native-blur';
import {useAppDispatch} from 'appRedux';
import {
  clearGiftCardPaymentSelection,
  setSelectedSpecialist,
} from 'appRedux/UserDataSlice';
import {images} from 'assets';
import {Text, Button} from 'common/components';
import {ProgressDark} from 'common/components/Progress.tsx';
import {useIsAnonymous} from 'hooks';
import {useRequestNotificationPermissionOnAuthScreen} from 'navigation/AppWithNavigationState/hooks/useRequestNotificationPermissionOnAuthScreen';
import {allServicesClearEditFlowParams} from 'navigation/paramList';
import TabHint from 'navigation/TabHint.tsx';
import {useTranslation} from 'react-i18next';
import {SvgUri} from 'react-native-svg';
import {StyleSheet} from 'react-native-unistyles';
import useMainController from 'TabLayer/Main/controller.ts';
import MasterCard from 'TabLayer/Main/MasterCard.tsx';
import RepeatVisitCard from 'TabLayer/Main/RepeatVisitCard.tsx';
import ServiceCard from 'TabLayer/Main/ServiceCard.tsx';
import VisitCard from 'TabLayer/Main/VisitCard.tsx';
import Notifications from '../../../assets/svg/Notifications.tsx';
import Sun from '../../../assets/svg/Sun.tsx';

const Main: FC<BottomTabScreenProps<{}>> = () => {
  const controller = useMainController();
  const isAnonymous = useIsAnonymous();

  const {t} = useTranslation(['main', 'allServices']);
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const scrollRef = useRef(null);
  useScrollToTop(scrollRef);
  useRequestNotificationPermissionOnAuthScreen();

  const renderRecommended = () => {
    if (!controller.recommended?.length) {
      return null;
    }

    return (
      <>
        {/*<Button text={t('main:bookVisit')} style={styles.bookBtn} />*/}
        <Text font={'I20'} style={[styles.defaultTitle, styles.mt16]}>
          {t('main:recommendedHeader')}
        </Text>
        <Text font={'I14'} style={styles.defaultCaption}>
          {t('main:recommendedCaption')}
        </Text>
        <FlatList
          contentContainerStyle={styles.serviceList}
          data={controller.recommended}
          horizontal
          keyExtractor={item => String(item.id)}
          ListHeaderComponent={<View style={styles.serviceListSideInset} />}
          ListFooterComponent={<View style={styles.serviceListSideInset} />}
          nestedScrollEnabled
          showsHorizontalScrollIndicator={false}
          style={styles.serviceListFlatList}
          renderItem={({item}) => <ServiceCard service={item} />}
        />
      </>
    );
  };

  const renderCategories = () => {
    return (
      <>
        <Button
          onPress={() => {
            navigation.navigate('AllServices', {
              categoryId: undefined,
              ...allServicesClearEditFlowParams,
            });
          }}
          text={t('main:toServiceCatalog')}
          variant={'white'}
          style={styles.bookBtn}
        />
        {controller.categories ? (
          <Text font={'I20'} style={[styles.defaultTitle70, styles.mt16]}>
            {t('main:premiumCareHeader')}
          </Text>
        ) : null}

        {controller.categories.map(it => (
          <TouchableOpacity
            onPress={() =>
              navigation.navigate('AllServices', {
                categoryId: it.id,
                ...allServicesClearEditFlowParams,
              })
            }
            key={it.id}>
            <ImageBackground
              style={styles.categoryImage}
              source={images.category_card}>
              {/*<Image*/}
              {/*  style={styles.categoryIcon}*/}
              {/*  source={{uri: it.imageUrl}}*/}
              {/*/>*/}
              <View style={styles.categoryRow}>
                <Text style={styles.categoryTitle} font={'I20'}>
                  {it.name}
                </Text>
                <Text style={styles.categoryView} font={'I14'}>
                  {t('main:viewServices')}
                </Text>
              </View>
              {it.imageUrl ? (
                <SvgUri
                  style={styles.categoryIcon}
                  width={56}
                  height={56}
                  uri={it.imageUrl}
                />
              ) : null}
            </ImageBackground>
          </TouchableOpacity>
        ))}
      </>
    );
  };

  const renderMasters = () => {
    return (
      <>
        <Text font={'I20'} style={[styles.defaultTitle, styles.mastersTitle]}>
          {t('main:allMasters')}
        </Text>
        {controller.masters.map(it => (
          <MasterCard
            key={it.id}
            onMasterSelectAndReturn={selectedMaster => {
              dispatch(setSelectedSpecialist(selectedMaster));
              navigation.dispatch(
                StackActions.push('AllServices', {
                  categoryId: undefined,
                  masterFirst: true,
                  masterIds: [selectedMaster.id],
                  ...allServicesClearEditFlowParams,
                }),
              );
            }}
            specialist={it}
          />
        ))}
        <Button
          onPress={() => navigation.navigate('AllMasters')}
          style={styles.bookBtn}
          text={t('main:allMasters')}
          variant={'white'}
        />
      </>
    );
  };

  return (
    <>
      <ScrollView
        refreshControl={
          <RefreshControl
            progressViewOffset={100}
            refreshing={controller.refreshing}
            onRefresh={controller.onRefresh}
          />
        }
        ref={scrollRef}
        contentContainerStyle={styles.container}>
        {!isAnonymous ? (
          <TouchableOpacity
            onPress={() => navigation.navigate('NotificationList')}>
            <Notifications
              style={
                I18nManager.isRTL
                  ? styles.notificationTouchableRotate
                  : styles.notificationTouchable
              }
            />
          </TouchableOpacity>
        ) : null}
        <View style={styles.header}>
          <Text style={styles.welcome} font={'I14'}>
            {t('main:welcome') + ', ' + (controller.user?.name || '') + '!'}
          </Text>
          <Sun />
        </View>
        <Text style={styles.headerCaption} font={'I14'}>
          {t('main:header')}
        </Text>
        {!isAnonymous && controller.isDashboardLoaded ? (
          <>
            {controller.currentOrder ? (
              <VisitCard order={controller.currentOrder} />
            ) : null}
            {controller.repeatOrder ? (
              <RepeatVisitCard order={controller.repeatOrder} />
            ) : null}
          </>
        ) : null}
        {!controller.isDashboardLoaded ? (
          <View style={styles.loader}>
            <ProgressDark />
          </View>
        ) : controller.categories.length === 0 &&
          controller.recommended.length === 0 &&
          controller.masters.length === 0 ? null : (
          <>
            {renderRecommended()}
            {renderCategories()}
            {renderMasters()}
          </>
        )}

        {/*<Button*/}
        {/*  text={t('main:allMasters')}*/}
        {/*  variant={'white'}*/}
        {/*  style={styles.bookBtn}*/}
        {/*/>*/}
        <TouchableOpacity
          onPress={() => {
            dispatch(clearGiftCardPaymentSelection());
            navigation.navigate('PurchaseGiftCard', {
              preselectedVariant: 'digital',
            });
          }}
          activeOpacity={0.9}>
          <ImageBackground
            style={styles.cardImage}
            source={images.vipBackground}>
            <BlurView
              blurType={'light'}
              blurAmount={30}
              style={styles.cardBlur}>
              <Text style={styles.cardTitle} font={'I20'}>
                {t('main:onlineCard')}
              </Text>
              <Button
                containerStyle={styles.giftSelectButton}
                text={t('main:select')}
                onPress={() => {
                  dispatch(clearGiftCardPaymentSelection());
                  navigation.navigate('PurchaseGiftCard', {
                    preselectedVariant: 'digital',
                  });
                }}
              />
            </BlurView>
          </ImageBackground>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => {
            dispatch(clearGiftCardPaymentSelection());
            navigation.navigate('PurchaseGiftCard', {
              preselectedVariant: 'physical',
            });
          }}
          activeOpacity={0.9}>
          <ImageBackground
            style={styles.cardImage}
            source={images.giftBackground}>
            <BlurView
              blurType={'light'}
              blurAmount={30}
              style={styles.cardBlur}>
              <Text style={styles.cardTitle} font={'I20'}>
                {t('main:vipCard')}
              </Text>
              <Button
                containerStyle={styles.giftSelectButton}
                text={t('main:select')}
                onPress={() => {
                  dispatch(clearGiftCardPaymentSelection());
                  navigation.navigate('PurchaseGiftCard', {
                    preselectedVariant: 'physical',
                  });
                }}
              />
            </BlurView>
          </ImageBackground>
        </TouchableOpacity>
      </ScrollView>
      {controller.selectedServices &&
        controller.selectedServices.length > 0 && (
          <Button
            onPress={() =>
              navigation.navigate('AllServices', {
                categoryId: undefined,
                ...allServicesClearEditFlowParams,
              })
            }
            text={t('allServices:continue')}
            style={styles.continueBtn}
          />
        )}
      <TabHint index={0} />
    </>
  );
};

export default Main;

const styles = StyleSheet.create((theme, rt) => ({
  bookBtn: {marginBottom: 40, marginTop: 16, paddingHorizontal: 16},
  calendarSection: {
    alignItems: 'center',
    marginTop: 24,
  },
  cardBlur: {
    alignItems: 'center',
    borderRadius: 20,
    bottom: 0,
    gap: 16,
    padding: 16,
    position: 'absolute',
    right: 0,
    width: '100%',
  },
  cardImage: {
    alignSelf: 'center',
    height: ((rt.screen.width - 32) / 328) * 280,
    marginBottom: 10,
    width: rt.screen.width - 32,
  },
  cardTitle: {color: theme.text.green},
  categoryIcon: {
    left: 10,
    position: 'absolute',
    top: 18,
  },
  categoryImage: {
    alignSelf: 'center',
    aspectRatio: 328 / 146,
    gap: 10,
    justifyContent: 'flex-end',
    marginBottom: 10,
    padding: 16,
    width: rt.screen.width - 32,
  },
  categoryRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  categoryTitle: {
    color: theme.text.black,
    width: '50%',
  },
  categoryView: {
    backgroundColor: theme.background.white,
    borderRadius: 20,
    paddingHorizontal: 24,
    paddingVertical: 10,
  },
  container: {
    paddingBottom: rt.insets.bottom + 64,
    paddingTop: rt.insets.top + 16,
  },
  continueBtn: {
    bottom: rt.insets.bottom + 84,
    left: 16,
    position: 'absolute',
    width: rt.screen.width - 32,
  },
  defaultCaption: {
    color: theme.text.brownGrey,
    marginTop: 16,
    paddingHorizontal: 16,
  },
  defaultTitle: {color: theme.text.green, paddingHorizontal: 16},
  defaultTitle70: {
    color: theme.text.green,
    marginBottom: 20,
    paddingHorizontal: 16,
    width: '70%',
  },
  giftSelectButton: {height: 40},
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    marginLeft: 16,
    width: '80%',
  },
  headerCaption: {
    color: theme.text.brownGrey,
    marginLeft: 16,
    marginTop: 12,
    width: '80%',
  },
  loader: {
    alignItems: 'center',
    height: rt.screen.height,
    justifyContent: 'center',
    width: rt.screen.width,
  },
  mastersTitle: {
    marginBottom: 16,
    marginTop: 40,
  },
  mb: {marginBottom: 8},
  mt16: {marginTop: 16},
  notificationTouchable: {
    position: 'absolute',
    right: 16,
    top: 0,
    transform: [{rotateY: '180deg'}],
  },
  notificationTouchableRotate: {
    position: 'absolute',
    right: 16,
    top: 0,
    transform: [{rotateY: '180deg'}],
  },
  serviceList: {
    gap: 8,
    marginTop: 20,
  },
  serviceListFlatList: {
    height: 280,
  },
  serviceListSideInset: {width: 8},
  status: {
    marginTop: 8,
    textAlign: 'center',
  },
  welcome: {
    color: theme.text.green,
  },
}));
