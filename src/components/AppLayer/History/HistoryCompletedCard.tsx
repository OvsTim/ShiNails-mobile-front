import {useState} from 'react';
import {View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import type {HistoryOrder} from 'api/types';
import {historyToRepeatOrder} from 'AppLayer/History/adapters';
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
import dayjs from 'dayjs';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import {formatDurationMinutes} from 'utils/formatDurationMinutes';
import {errorToast} from 'utils/toasts';

type Props = {
  order: HistoryOrder;
};

const HistoryCompletedCard = ({order}: Props) => {
  const {t} = useTranslation(['main']);
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const [repeatLoading, setRepeatLoading] = useState(false);

  const repeatOrder = historyToRepeatOrder(order);

  const onRepeat = async () => {
    if (repeatLoading) {
      return;
    }

    setRepeatLoading(true);
    try {
      const result = await dispatch(getBookingRepeatDetailsRequest(order.id));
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
  };

  const onLeaveReview = () => {
    navigation.navigate('LeaveFeedback', {order: repeatOrder});
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.firstBlock}>
          <Text style={styles.yourVisit} font={'I14'} color={'brownGrey'}>
            {t('main:yourVisitHeader')}
          </Text>
          <Text font={'I14'} style={styles.caption}>
            {t('main:completedCaption')}
          </Text>
        </View>
        <View style={styles.divider} />
        <View style={styles.secondBlock}>
          <Text style={styles.procedureName} font={'I14Semibold'}>
            {order.services.length ? order.services.join(', ') : '—'}
          </Text>
          <View style={styles.timeDurationRow}>
            <Text font={'I14'} style={styles.timeDurationText}>
              {formatDurationMinutes(order.duration, t)}
            </Text>
            <View style={styles.dot} />
            <Text font={'I14'} style={styles.timeDurationText}>
              {t('main:sar') + ' ' + order.price}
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
        </View>
      </View>
      <View style={styles.buttonsRow}>
        <Button
          onPress={onRepeat}
          loading={repeatLoading}
          containerStyle={styles.repeatBtn}
          text={t('main:repeat')}
          variant={'filled'}
        />
        <Button
          onPress={onLeaveReview}
          containerStyle={styles.reviewBtn}
          text={t('main:leaveAReview')}
          variant={'outline'}
        />
      </View>
      <View style={styles.badge}>
        <Text style={styles.badgeText} font={'I12'}>
          {t('main:completed')}
        </Text>
      </View>
    </View>
  );
};

export default HistoryCompletedCard;

const styles = StyleSheet.create((theme, rt) => ({
  badge: {
    position: 'absolute',
    top: 16,
    ...(rt.rtl ? {left: 16} : {right: 16}),
    backgroundColor: theme.background.white,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeText: {
    color: theme.text.green,
  },
  buttonsRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  caption: {
    marginTop: 3,
    width: '100%',
  },
  container: {
    backgroundColor: theme.background.card,
    borderRadius: 20,
    gap: 16,
    margin: 16,
    padding: 16,
  },
  content: {
    gap: 16,
  },
  divider: {
    backgroundColor: theme.background.dividerLight,
    height: 1,
    width: '100%',
  },
  dot: {
    backgroundColor: theme.text.brownGrey,
    borderRadius: 2,
    height: 4,
    width: 4,
  },
  firstBlock: {
    gap: 8,
  },
  procedureName: {
    marginBottom: 8,
  },
  repeatBtn: {
    height: 40,
  },
  reviewBtn: {
    flex: 1,
    height: 40,
  },
  secondBlock: {
    gap: 8,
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
    width: '100%',
  },
}));
