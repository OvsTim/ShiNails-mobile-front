import {FC, useCallback} from 'react';
import {FlatList, TouchableOpacity, View} from 'react-native';
import {StaticScreenProps} from '@react-navigation/core';
import {useNavigation} from '@react-navigation/native';
import type {Service} from 'api/types';
import useAllServicesController from 'AppLayer/AllServices/controller.tsx';
import ServiceCardHalf from 'AppLayer/AllServices/ServiceCardHalf.tsx';
import {useAppDispatch} from 'appRedux';
import {setSelectedServiceForGiftCard} from 'appRedux/UserDataSlice';
import {Button, Text} from 'common/components';
import {ProgressDark} from 'common/components/Progress.tsx';
import dayjs from 'dayjs';
import {RootStackParamList} from 'navigation/Navigator.tsx';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import Calendar from '../../../assets/svg/Calendar.tsx';
import ChewroneLeft from '../../../assets/svg/ChewroneLeft.tsx';

type Props = StaticScreenProps<RootStackParamList['AllServices']>;
const AllServices: FC<Props> = ({route}: Props) => {
  const controller = useAllServicesController(route.params);
  const {t} = useTranslation(['allServices']);
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const selectForGiftCard = route.params?.selectForGiftCard === true;
  const hideDateRow = route.params?.hideDateRow === true;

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
        {!selectForGiftCard && !hideDateRow && (
          <>
            <TouchableOpacity
              style={styles.selectTouchable}
              onPress={controller.onDateRowPress}>
              <View style={styles.calendarBackground}>
                <Calendar />
              </View>
              <Text font={'I14Semibold'} style={styles.selectDateTxt}>
                {controller.appointmentDate
                  ? dayjs(controller.appointmentDate).format(
                      'MMMM D, YYYY HH:mm',
                    )
                  : t('selectDateAndTime')}
              </Text>
              <ChewroneLeft style={styles.icon} />
            </TouchableOpacity>
            {/* Select Master field and master card commented – allow next without master
            {controller.selectedSpecialist ? (
              <View style={styles.selectedMaster}>
              <MasterCard
                disableSelectedOpacity
                specialist={controller.selectedSpecialist}
              />
              </View>
            ) : (
              <TouchableOpacity
                style={styles.selectTouchable}
                onPress={controller.onMasterRowPress}>
                <View style={styles.calendarBackground} >
                  <Person/>
                </View>

                <Text font={'I14Semibold'} style={styles.selectDateTxt}>
                  {t('allServices:selectMaster')}
                </Text>
                <ChewroneLeft style={styles.icon} />
              </TouchableOpacity>
            )}
            */}
          </>
        )}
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
        <Text font={'I16Semibold'} style={styles.emptyTitle}>
          {t('noServicesInCategoryTitle')}
        </Text>
        <Text font={'I14'} style={styles.emptyCaption}>
          {t('noServicesInCategoryCaption')}
        </Text>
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
        numColumns={2}
        renderItem={({item}) => (
          <ServiceCardHalf
            service={item}
            onSelectService={
              selectForGiftCard ? onSelectServiceForGiftCard : undefined
            }
          />
        )}
      />
      {!selectForGiftCard && controller.isContinueVisible ? (
        <Button
          loading={controller.loadingContinue}
          onPress={controller.onContinuePressed}
          text={t('allServices:continue')}
          style={styles.continueBtn}
        />
      ) : !selectForGiftCard && controller.isNextVisible ? (
        <Button
          loading={controller.loadingContinue}
          onPress={controller.onNextPressed}
          text={t('allServices:next')}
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
  calendarBackground: {
    alignItems: 'center',
    backgroundColor: theme.background.white,
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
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
  icon: {
    alignSelf: 'center',
    position: 'absolute',
    right: 0,
    top: 12,
    transform: [{rotate: '180deg'}],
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
  loader: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
  selectDateTxt: {
    color: theme.text.green,
  },
  selectTouchable: {
    alignItems: 'center',
    borderBottomColor: '#F1EBDE',
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
    paddingBottom: 16,
  },
  selectedMaster: {
    marginBottom: 16,
  },
  topContainer: {
    alignItems: 'center',
    backgroundColor: theme.background.bg,
    flex: 1,
  },
}));
