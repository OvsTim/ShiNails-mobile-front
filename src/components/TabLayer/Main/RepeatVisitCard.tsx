import {useState} from 'react';
import {View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {RepeatOrder} from 'api/types';
import {useAppDispatch} from 'appRedux';
import {getBookingRepeatDetailsRequest} from 'appRedux/thunks';

import {
  setLocation,
  setRepeatSourceBookingId,
  setSelectedSpecialist,
  setSelectedVisitSlots,
  setServices,
} from 'appRedux/UserDataSlice.ts';
import {Button, Text} from 'common/components';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import {formatDurationMinutes} from 'utils/formatDurationMinutes';
import {errorToast} from 'utils/toasts';

type Props = {
  order: RepeatOrder;
};

const RepeatVisitCard = ({order}: Props) => {
  const {t} = useTranslation(['main']);
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const [repeatLoading, setRepeatLoading] = useState(false);

  return (
    <View style={styles.container}>
      <Text font={'I14'}>{t('main:repeatHeader')}</Text>
      <Text font={'I14'} color={'brownGrey'} style={styles.caption}>
        {t('main:repeatCaption')}
      </Text>
      <View style={styles.divider} />
      <Text style={styles.procedureName} font={'I14Semibold'}>
        {order.services.map(it => it.name).join(', ')}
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
        {/*<View style={styles.dot} />*/}
        {/*<Text font={'I14'} style={styles.timeDurationText}>*/}
        {/*  {dayjs(order.date).format('MMMM DD')}*/}
        {/*</Text>*/}
        {/*<View style={styles.dot} />*/}
        {/*<Text font={'I14'} style={styles.timeDurationText}>*/}
        {/*  {dayjs(order.date).format('HH:mm')}*/}
        {/*</Text>*/}
      </View>
      <Button
        onPress={async () => {
          if (repeatLoading) {
            return;
          }

          setRepeatLoading(true);
          try {
            const result = await dispatch(
              getBookingRepeatDetailsRequest(order.id),
            );
            const payload = unwrapResult(result);
            dispatch(setServices(payload.services));
            dispatch(setSelectedVisitSlots(payload.slots));
            dispatch(setSelectedSpecialist(payload.specialist));
            dispatch(setRepeatSourceBookingId(payload.bookingId));
            if (payload.address != null) {
              dispatch(
                setLocation({
                  address: payload.address.name ?? '',
                  point: {
                    latitude: payload.address.lat,
                    longitude: payload.address.lng,
                  },
                }),
              );
            }

            navigation.navigate('SelectDateTime', {
              goToSelectLocationOnContinue: true,
              requireBookingValidateBeforeLocation: true,
            });
          } catch (error) {
            errorToast(
              (error as {message?: string})?.message ?? 'COMMON:unknownError',
            );
          } finally {
            setRepeatLoading(false);
          }
        }}
        loading={repeatLoading}
        containerStyle={[styles.btnsRepeat, styles.btnsRepeatFirst]}
        text={t('main:repeatAppointment')}
      />
      <Button
        containerStyle={styles.btnsRepeat}
        variant={'outline'}
        onPress={() => navigation.navigate('LeaveFeedback', {order})}
        text={t('main:leaveAReview')}
      />
    </View>
  );
};

export default RepeatVisitCard;

const styles = StyleSheet.create((theme, rt) => ({
  btns: {
    width: '100%',
  },

  btnsRepeat: {
    height: 40,
  },
  btnsRepeatFirst: {
    marginBottom: 10,
    marginTop: 16,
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
    marginTop: 3,
    width: '100%',
  },
  container: {
    backgroundColor: theme.background.white,
    borderRadius: 20,
    margin: 16,
    padding: 16,
  },
  divider: {
    backgroundColor: theme.background.dividerLight,
    height: 1,
    marginVertical: 16,
    width: '100%',
  },
  dot: {
    backgroundColor: theme.text.brownGrey,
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
    gap: 8,
  },
  timeDurationText: {
    color: theme.text.brownGrey,
  },
  yourVisit: {
    color: theme.text.white,
    opacity: 0.42,
    width: '50%',
  },
}));
