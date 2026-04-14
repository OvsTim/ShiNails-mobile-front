import {FC, useRef, useState} from 'react';
import {FlatList, ImageBackground, TouchableOpacity, View} from 'react-native';
import {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import {useNavigation, useScrollToTop} from '@react-navigation/native';
import {BlurView} from '@sbaiahmed1/react-native-blur';
import ServiceCardHalf from 'AppLayer/AllServices/ServiceCardHalf.tsx';
import GroupBookingRequestModal from 'AppLayer/GroupBookingRequestModal/index.tsx';
import {useAppDispatch} from 'appRedux';
import {setBookingEnteredViaReserveTab} from 'appRedux/UserDataSlice.ts';
import {images} from 'assets';
import {Button, Text} from 'common/components';
import {ProgressDark} from 'common/components/Progress.tsx';
import {useToast} from 'context';
import {useIsAnonymous} from 'hooks';
import TabHint from 'navigation/TabHint.tsx';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import useReserveController from 'TabLayer/Reserve/controller.tsx';

const GAP = 10;
const HORIZONTAL_PADDING = 16;
const TAB_BAR_HEIGHT = 52;
const TAB_BAR_BOTTOM_OFFSET = 16;

const Reserve: FC<BottomTabScreenProps<{}>> = () => {
  const controller = useReserveController();
  const {t} = useTranslation(['groupBooking', 'tabHints', 'allServices']);
  const {t: tCommon} = useTranslation(['common']);
  const dispatch = useAppDispatch();
  const {showToast} = useToast();
  const isAnonymous = useIsAnonymous();
  const listRef = useRef<FlatList>(null);
  const navigation = useNavigation();
  useScrollToTop(listRef);

  const [isGroupBookingModalVisible, setIsGroupBookingModalVisible] =
    useState(false);

  const onRequestGroupBooking = () => {
    setIsGroupBookingModalVisible(true);
  };

  const goAdditional = () => {
    if (isAnonymous) {
      showToast(tCommon('authorizationRequired'), 'warn');
      navigation.navigate('TabStack', {screen: 'Profile'});
      return;
    }

    dispatch(setBookingEnteredViaReserveTab(true));
    navigation.navigate('GroupBookingAdditionalServices');
  };

  const renderHeader = () => (
    <>
      <View style={styles.topBlock}>
        <Text style={styles.topTitle} font={'I20'}>
          {t('groupBooking:topTitle')}
        </Text>
        <Text style={styles.topSubtitle} font={'I14'}>
          {t('groupBooking:topSubtitle')}
        </Text>
      </View>
      <View style={styles.heroWrap}>
        <ImageBackground
          source={images.group}
          style={styles.heroImage}
          resizeMode="cover">
          <BlurView blurType="light" blurAmount={30} style={styles.cardBlur}>
            <Text style={styles.cardTitle} font={'I20'}>
              {t('groupBooking:title')}
            </Text>
            <Text style={styles.cardSubtitle} font={'I14'}>
              {t('groupBooking:subtitle')}
            </Text>
            <Button
              containerStyle={styles.cardButton}
              text={t('groupBooking:requestGroupBooking')}
              onPress={onRequestGroupBooking}
            />
          </BlurView>
        </ImageBackground>
      </View>
      <View style={styles.categoryRow}>
        {controller.categories.map(it => (
          <TouchableOpacity
            key={it.id}
            onPress={() => controller.setSelectedCategory(it.id)}
            style={
              controller.selectedCategory === it.id
                ? styles.categoryTouchableSelected
                : styles.categoryTouchable
            }>
            <Text font={'I14'} style={styles.categoryText}>
              {it.name}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </>
  );

  const renderEmpty = () => {
    if (controller.isServicesLoading) {
      return (
        <View style={styles.loader}>
          <ProgressDark />
        </View>
      );
    }

    return (
      <View style={styles.emptyState}>
        <Text font={'I16Semibold'} style={styles.emptyTitle}>
          {t('allServices:noServicesInCategoryTitle')}
        </Text>
        <Text font={'I14'} style={styles.emptyCaption}>
          {t('allServices:noServicesInCategoryCaption')}
        </Text>
      </View>
    );
  };

  const renderListFooter = () => {
    if (!controller.isServicesLoadingMore || !controller.hasNextPage) {
      return null;
    }

    return (
      <View style={styles.footerLoader}>
        <ProgressDark />
      </View>
    );
  };

  return (
    <>
      <View style={styles.topContainer}>
        <FlatList
          ref={listRef}
          ListHeaderComponent={renderHeader}
          ListEmptyComponent={renderEmpty}
          contentContainerStyle={styles.listContent}
          columnWrapperStyle={styles.columnWrapper}
          data={controller.services}
          keyExtractor={item => String(item.id)}
          ListFooterComponent={renderListFooter}
          numColumns={2}
          onEndReached={controller.loadMoreServices}
          onEndReachedThreshold={0.3}
          renderItem={({item}) => (
            <ServiceCardHalf service={item} forGroupBooking={!isAnonymous} />
          )}
        />
      </View>
      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.additionalServicesRow}
          onPress={goAdditional}
          activeOpacity={0.8}>
          <Text font={'I14Semibold'} style={styles.additionalServicesText}>
            {t('groupBooking:selectAdditionalServices')}
          </Text>
        </TouchableOpacity>
        <Button
          text={t('groupBooking:continue')}
          onPress={goAdditional}
          style={styles.continueBtn}
        />
      </View>
      <TabHint index={1} />
      <GroupBookingRequestModal
        isVisible={isGroupBookingModalVisible}
        onClose={() => setIsGroupBookingModalVisible(false)}
      />
    </>
  );
};

export default Reserve;

const styles = StyleSheet.create((theme, rt) => ({
  additionalServicesRow: {
    marginBottom: 12,
    paddingVertical: 8,
  },
  additionalServicesText: {
    color: theme.text.green,
  },
  bottomBar: {
    backgroundColor: theme.background.bg,
    bottom: 0,
    paddingBottom:
      rt.insets.bottom + TAB_BAR_BOTTOM_OFFSET + TAB_BAR_HEIGHT + 16,
    paddingHorizontal: 16,
    paddingTop: 16,
    position: 'absolute',
    width: '100%',
  },
  cardBlur: {
    alignItems: 'center',
    borderRadius: 20,
    bottom: 0,
    gap: 12,
    padding: 16,
    position: 'absolute',
    right: 0,
    width: '100%',
  },
  cardButton: {
    height: 40,
    width: '100%',
  },
  cardSubtitle: {
    color: theme.text.black,
    textAlign: 'center',
  },
  cardTitle: {
    color: theme.text.green,
    textAlign: 'center',
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  categoryText: {
    color: theme.text.green,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  categoryTouchable: {
    backgroundColor: theme.background.white,
    borderRadius: 20,
  },
  categoryTouchableSelected: {
    borderColor: theme.background.green,
    borderRadius: 20,
    borderWidth: 1,
  },
  columnWrapper: {
    gap: GAP,
    marginBottom: GAP,
  },
  continueBtn: {
    width: '100%',
  },
  emptyCaption: {
    color: theme.text.brownGrey,
    marginTop: 8,
    textAlign: 'center',
  },
  emptyState: {
    alignItems: 'center',
    alignSelf: 'center',
    maxWidth: 320,
    paddingHorizontal: 16,
    paddingVertical: 24,
    width: '100%',
  },
  emptyTitle: {
    color: theme.text.green,
    textAlign: 'center',
  },
  footerLoader: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 12,
    paddingTop: 8,
    width: '100%',
  },
  heroImage: {
    height: ((rt.screen.width - 32) / 328) * 280,
    width: rt.screen.width - 32,
  },
  heroWrap: {
    alignSelf: 'center',
    marginBottom: 16,
    width: rt.screen.width - 32,
  },
  listContent: {
    paddingBottom:
      rt.insets.bottom + TAB_BAR_BOTTOM_OFFSET + TAB_BAR_HEIGHT + 120,
    paddingHorizontal: HORIZONTAL_PADDING,
  },
  loader: {
    alignItems: 'center',
    height: 200,
    justifyContent: 'center',
    width: '100%',
  },
  topBlock: {
    gap: 12,
    paddingBottom: 16,
    paddingTop: rt.insets.top + 16,
  },
  topContainer: {
    alignItems: 'center',
    backgroundColor: theme.background.bg,
    flex: 1,
  },
  topSubtitle: {
    color: theme.text.brownGrey,
  },
  topTitle: {
    color: theme.text.green,
  },
}));
