import {useState} from 'react';
import {TouchableOpacity, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {CurrentOrder} from 'api/types';
import {useAppDispatch} from 'appRedux';
import {
  getUserHistoryRequest,
  getBookingEditDetailsRequest,
  getMainDashboardRequest,
  postBookingCancelRequest,
} from 'appRedux/thunks';
import {
  setCurrentOrder,
  setEditAppointmentDate,
  setEditOriginalTotalPrice,
  setEditSelectedSpecialist,
  setEditServices,
  setIsEdit,
  setSelectedVisitSlots,
} from 'appRedux/UserDataSlice.ts';
import {Button, DialogView, Text} from 'common/components';
import dayjs from 'dayjs';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import {mapEditDetailsToPrefill} from 'utils/bookingEditAdapters';
import {formatDurationMinutes} from 'utils/formatDurationMinutes';
import {errorToast, getThunkRejectionMessage} from 'utils/toasts';
import Delete from '../../../assets/svg/Delete.tsx';

type Props = {
  order: CurrentOrder;
};

const VisitCard = ({order}: Props) => {
  const {t} = useTranslation(['main']);
  const dispatch = useAppDispatch();
  const [cancelVisible, setCancelVisible] = useState(false);
  const [supportVisible, setSupportVisible] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const navigation = useNavigation();

  const onCancelPressed = () => {
    setCancelVisible(false);
    dispatch(postBookingCancelRequest(order.id))
      .then(unwrapResult)
      .then(() =>
        Promise.all([
          dispatch(getMainDashboardRequest()),
          dispatch(getUserHistoryRequest()),
        ]),
      );
  };

  const onSupportPressed = () => {
    setSupportVisible(false);
    navigation.navigate('CreateTicket');
  };

  const onEditPressed = () => {
    if (!order.canCancel) {
      setSupportVisible(true);
    } else {
      if (editLoading) return;
      setEditLoading(true);
      dispatch(getBookingEditDetailsRequest(order.id))
        .then(unwrapResult)
        .then(response => {
          const details = response.data;
          if (!details) {
            throw new Error('No edit details payload');
          }

          const prefill = mapEditDetailsToPrefill({
            details,
            currentOrder: order,
          });

          dispatch(setCurrentOrder(order));
          dispatch(setIsEdit(true));
          dispatch(setEditServices(prefill.editServices));
          dispatch(setEditAppointmentDate(prefill.editAppointmentDate));
          dispatch(setEditOriginalTotalPrice(prefill.editOriginalTotalPrice));
          dispatch(setEditSelectedSpecialist(prefill.editSelectedSpecialist));
          dispatch(setSelectedVisitSlots(prefill.selectedVisitSlots));
          navigation.navigate('EditVisit');
        })
        .catch(error => {
          const msg = getThunkRejectionMessage(error) ?? 'COMMON:unknownError';
          errorToast(msg);
        })
        .finally(() => {
          setEditLoading(false);
        });
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.firstRow}>
        <Text style={styles.yourVisit} font={'I14'}>
          {t('main:yourVisitHeader')}
        </Text>
        <Text style={styles.schedule} font={'I12'}>
          {t('main:scheduled')}
        </Text>
      </View>
      <Text font={'I14'} style={styles.caption}>
        {t('main:scheduledCaption')}
      </Text>
      <View style={styles.divider} />
      <Text style={styles.procedureName} font={'I14Semibold'}>
        {order.services.map(it => it.name).join(',')}
      </Text>
      <View style={styles.timeDurationRow}>
        <Text font={'I14'} style={styles.timeDurationText}>
          {order.services?.length
            ? formatDurationMinutes(
                order.services.reduce((a, c) => a + c.duration, 0),
                t,
              )
            : ''}
        </Text>
        <View style={styles.dot} />
        <Text font={'I14'} style={styles.timeDurationText}>
          {t('main:sar') +
            ' ' +
            order.services
              .map(it => parseInt(it.price, 10))
              .reduce((accumulator, currentValue) => {
                return accumulator + currentValue;
              }, 0)}
        </Text>
        <View style={styles.dot} />
        <Text font={'I14'} style={styles.timeDurationText}>
          {dayjs(order.date).format('MMMM DD')}
        </Text>
        <View style={styles.dot} />
        <Text font={'I14'} style={styles.timeDurationText}>
          {dayjs(order.date).format('HH:mm')}
        </Text>
      </View>
      <View style={styles.lastRow}>
        <Button
          onPress={onEditPressed}
          containerStyle={styles.editBtn}
          loading={editLoading}
          text={t('main:editVisit')}
          variant={'white'}
        />
        <TouchableOpacity
          onPress={() => {
            console.log('order', order);
            if (order.canCancel === true) {
              setCancelVisible(true);
            } else setSupportVisible(true);
          }}>
          <Delete />
        </TouchableOpacity>
      </View>
      <DialogView
        isVisible={cancelVisible}
        modalStyle={{}}
        onBackButtonPress={() => setCancelVisible(false)}
        onBackdropPress={() => setCancelVisible(false)}
        onSwipeComplete={() => setCancelVisible(false)}
        onModalHide={() => setCancelVisible(false)}>
        <View style={styles.modalContainer}>
          <Text style={styles.textAlign} font={'I20'} color={'green'}>
            {t('main:cancelTitle')}
          </Text>
          <Text style={styles.textAlign} font={'I14'} color={'brownGrey'}>
            {t('main:cancelSubtitle')}
          </Text>
          <View style={styles.btnsRow}>
            <Button
              onPress={onCancelPressed}
              style={styles.btnsYesNo}
              variant={'outline'}
              text={t('main:cancelYesText')}
            />
            <Button
              onPress={() => setCancelVisible(false)}
              style={styles.btnsYesNo}
              variant={'outline'}
              text={t('main:cancelNoText')}
            />
          </View>
        </View>
      </DialogView>
      <DialogView
        isVisible={supportVisible}
        modalStyle={{}}
        onBackButtonPress={() => setSupportVisible(false)}
        onBackdropPress={() => setSupportVisible(false)}
        onSwipeComplete={() => setSupportVisible(false)}
        onModalHide={() => {}}>
        <View style={styles.modalContainer}>
          <Text style={styles.textAlign} font={'I20'} color={'green'}>
            {t('main:noteTitle')}
          </Text>
          <Text style={styles.textAlign} font={'I14'} color={'brownGrey'}>
            {t('main:noteSubtitle')}
          </Text>
          <Button
            style={styles.btns}
            onPress={() => setSupportVisible(false)}
            text={t('main:iGotIt')}
          />
          <Button
            onPress={onSupportPressed}
            style={styles.btns}
            variant={'outline'}
            text={t('main:writeSupport')}
          />
        </View>
      </DialogView>
    </View>
  );
};

export default VisitCard;

const styles = StyleSheet.create((theme, rt) => ({
  btns: {
    width: '100%',
  },
  btnsRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  btnsYesNo: {
    gap: 8,
    width: '48%',
  },
  caption: {
    color: theme.text.white,
    marginTop: 3,
    width: '100%',
  },
  container: {
    backgroundColor: theme.background.green,
    borderRadius: 20,
    margin: 16,
    padding: 16,
  },
  divider: {
    backgroundColor: theme.background.white,
    height: 1,
    marginVertical: 16,
    opacity: 0.16,
    width: '100%',
  },
  dot: {
    backgroundColor: theme.background.white,
    borderRadius: 2,
    height: 4,
    width: 4,
  },
  editBtn: {
    height: 40,
  },
  firstRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  lastRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },

  modalContainer: {
    alignItems: 'center',
    backgroundColor: theme.background.white,
    borderRadius: 20,
    gap: 16,
    padding: 16,
    width: rt.screen.width - 32,
  },
  procedureName: {
    color: theme.text.white,
    marginBottom: 8,
  },
  schedule: {
    backgroundColor: theme.background.whiteOpacity,
    borderRadius: 10,
    color: theme.text.white,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  textAlign: {
    textAlign: 'center',
  },
  timeDurationRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timeDurationText: {
    color: theme.text.white,
    opacity: 0.42,
  },
  yourVisit: {
    color: theme.text.white,
    opacity: 0.42,
    width: '50%',
  },
}));
