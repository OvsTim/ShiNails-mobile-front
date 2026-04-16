import {FC, useCallback} from 'react';
import {FlatList, Image, TouchableOpacity, View} from 'react-native';
import {StaticScreenProps} from '@react-navigation/core';
import {useNavigation} from '@react-navigation/native';
import type {Service} from 'api/types';
import useAllServicesController from 'AppLayer/AllServices/controller.tsx';
import ServiceCardHalf from 'AppLayer/AllServices/ServiceCardHalf.tsx';
import {useAppDispatch} from 'appRedux';
import {setSelectedServiceForGiftCard} from 'appRedux/UserDataSlice';
import {Button, Text} from 'common/components';
import {ProgressDark} from 'common/components/Progress.tsx';
import {images} from 'assets';
import Calendar from 'assets/svg/Calendar.tsx';
import {RootStackParamList} from 'navigation/Navigator.tsx';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';

type Props = StaticScreenProps<RootStackParamList['AllServices']>;
const AllServices: FC<Props> = ({route}: Props) => {
  const controller = useAllServicesController(route.params);
  const {t} = useTranslation(['allServices']);
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const selectForGiftCard = route.params?.selectForGiftCard === true;

  const onSelectServiceForGiftCard = useCallback(
    (service: Service) => {
      dispatch(setSelectedServiceForGiftCard(service));
      navigation.goBack();
    },
    [dispatch, navigation],
  );

  const renderHeader = () => {
    return (
      <View>
        <Text style={styles.caption} font={'I14'}>
          {t('allServices:caption')}
        </Text>
        {!selectForGiftCard && controller.showDateTimeRow ? (
          <TouchableOpacity
            activeOpacity={0.7}
            onPress={controller.onDateRowPress}
            style={styles.dateTimePickerRow}
            accessibilityRole="button"
            accessibilityLabel={t('allServices:selectDateAndTime')}>
            <View style={styles.dateTimePickerLeft}>
              <View style={styles.metaIconCircle}>
                <Calendar width={16} height={16} />
              </View>
              <Text
                font={'I14Semibold'}
                style={styles.dateTimeValue}
                numberOfLines={1}>
                {controller.appointmentDateDisplay ??
                  t('allServices:selectDateAndTime')}
              </Text>
            </View>
            <Image
              source={images.arrow_right}
              style={styles.pickerChevron}
            />
          </TouchableOpacity>
        ) : null}
        {!controller.masterFirstFlow ? (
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
        ) : null}
      </View>
    );
  };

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
        <Text font={'I16'} style={styles.emptyTitle}>
          {t('noServicesInCategoryTitle')}
        </Text>
        <Text font={'I14'} style={styles.emptyCaption}>
          {t('noServicesInCategoryCaption')}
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
    <View style={styles.topContainer}>
      <FlatList
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.container}
        columnWrapperStyle={styles.columnWrapper}
        data={controller.services}
        keyExtractor={item => String(item.id)}
        ListFooterComponent={renderListFooter}
        numColumns={2}
        onEndReached={controller.loadMoreServices}
        onEndReachedThreshold={0.3}
        renderItem={({item}) => (
          <ServiceCardHalf
            service={item}
            onSelectService={
              selectForGiftCard ? onSelectServiceForGiftCard : undefined
            }
          />
        )}
      />
      {!selectForGiftCard && controller.isPrimaryButtonVisible ? (
        <Button
          loading={controller.loadingContinue}
          onPress={controller.onPrimaryPressed}
          text={t(controller.primaryButtonTitleKey)}
          style={styles.continueBtn}
        />
      ) : null}
    </View>
  );
};

export default AllServices;

const GAP = 10;
const HORIZONTAL_PADDING = 16;

const styles = StyleSheet.create((theme, rt) => ({
  caption: {
    color: theme.text.brownGrey,
    marginBottom: 24,
    marginTop: 12,
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  dateTimePickerRow: {
    alignItems: 'center',
    borderBottomColor: theme.background.dividerLight,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingBottom: 16,
    width: '100%',
  },
  dateTimePickerLeft: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 12,
    marginRight: 8,
    minWidth: 0,
  },
  metaIconCircle: {
    alignItems: 'center',
    backgroundColor: theme.background.white,
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  dateTimeValue: {
    color: theme.text.green,
    flex: 1,
  },
  pickerChevron: {
    height: 16,
    width: 16,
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

  container: {
    paddingBottom: rt.insets.bottom + 100,
    paddingHorizontal: HORIZONTAL_PADDING,
  },
  continueBtn: {
    bottom: rt.insets.bottom + 16,
    position: 'absolute',
    width: rt.screen.width - 32,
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
    paddingVertical: 32,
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
  loader: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
  topContainer: {
    alignItems: 'center',
    backgroundColor: theme.background.bg,
    flex: 1,
  },
}));
