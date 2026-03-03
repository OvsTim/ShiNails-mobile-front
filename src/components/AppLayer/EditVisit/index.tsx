import {FlatList, TouchableOpacity, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import ServiceCardHalf from 'AppLayer/AllServices/ServiceCardHalf.tsx';
import useEditServiceController from 'AppLayer/EditVisit/controller.ts';
import {Button, DialogView, Text} from 'common/components';
import dayjs from 'dayjs';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import MasterCard from 'TabLayer/Main/MasterCard.tsx';
import Calendar from '../../../assets/svg/Calendar.tsx';
import ChewroneLeft from '../../../assets/svg/ChewroneLeft.tsx';
import Person from '../../../assets/svg/Person.tsx';

const EditVisit = () => {
  const navigation = useNavigation();
  const {t} = useTranslation(['allServices', 'main', 'confirmOrder']);
  const controller = useEditServiceController();

  const renderHeader = () => {
    return (
      <View>
        <TouchableOpacity
          style={styles.selectTouchable}
          onPress={() => navigation.navigate('SelectDateTime')}>
          <View style={styles.calendarBackground}>
            <Calendar />
          </View>
          <Text font={'I14Semibold'} style={styles.selectDateTxt}>
            {controller.editAppointmentDate
              ? dayjs(controller.editAppointmentDate).format(
                  'MMMM D, YYYY HH:mm',
                )
              : t('selectDateAndTime')}
          </Text>
          <ChewroneLeft style={styles.icon} />
        </TouchableOpacity>
        {controller.editSelectedSpecialist ? (
          <MasterCard
            isEditVisit
            specialist={controller.editSelectedSpecialist}
          />
        ) : (
          <TouchableOpacity
            style={styles.selectTouchable}
            onPress={() => navigation.navigate('SelectDateTime')}>
            <View style={styles.calendarBackground}>
              <Person />
            </View>
            <Text font={'I14Semibold'} style={styles.selectDateTxt}>
              {t('allServices:selectMaster')}
            </Text>
            <ChewroneLeft style={styles.icon} />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <View>
      <FlatList
        ListHeaderComponent={renderHeader}
        contentContainerStyle={styles.container}
        columnWrapperStyle={styles.columnWrapper}
        data={controller.fullServices}
        keyExtractor={item => String(item.id)}
        numColumns={2}
        renderItem={({item}) => <ServiceCardHalf service={item} />}
      />
      {controller.isContinueVisible ? (
        <Button
          loading={controller.loadingContinue}
          onPress={controller.onContinuePressed}
          text={t('allServices:continue')}
          style={styles.continueBtn}
        />
      ) : null}
      <DialogView
        isVisible={controller.priceWarningModalVisible}
        modalStyle={{}}
        onBackButtonPress={controller.onDismissPriceWarning}
        onBackdropPress={controller.onDismissPriceWarning}
        onSwipeComplete={controller.onDismissPriceWarning}
        onModalHide={controller.onDismissPriceWarning}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle} font={'I20'} color={'green'}>
            {t('confirmOrder:priceWarningTitle' as never)}
          </Text>
          <Text style={styles.modalSubtitle} font={'I14'} color={'brownGrey'}>
            {t('confirmOrder:priceWarningCaption' as never)}
          </Text>
          <View style={styles.modalButtons}>
            <Button
              onPress={controller.onDismissPriceWarning}
              style={styles.modalButton}
              variant="outline"
              text={t('confirmOrder:priceWarningGotIt' as never)}
            />
            <Button
              onPress={controller.onCancelOrderFromWarning}
              style={styles.modalButton}
              variant="outline"
              text={t('confirmOrder:priceWarningCancelOrder' as never)}
            />
          </View>
        </View>
      </DialogView>
    </View>
  );
};

export default EditVisit;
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
  columnWrapper: {
    gap: GAP,
    marginBottom: GAP,
  },
  container: {
    paddingBottom: rt.insets.bottom + 100,
    paddingHorizontal: HORIZONTAL_PADDING,
  },
  continueBtn: {
    alignSelf: 'center',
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
    marginHorizontal: 16,
    paddingBottom: 16,
  },
}));
