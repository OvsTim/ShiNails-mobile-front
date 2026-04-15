import {useCallback, useState} from 'react';
import {FlatList, ListRenderItem, View} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import type {NotificationType, RepeatOrder} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {
  getBookingRepeatDetailsRequest,
  getUserNotificationsRequest,
} from 'appRedux/thunks';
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
import {visitFlatToRepeatOrder} from 'utils/visitContractAdapters';

const NotificationList = () => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const list = useAppSelector(state => state.data.notifications ?? []);
  const {t, i18n} = useTranslation(['notifications', 'main']);
  const [repeatLoadingId, setRepeatLoadingId] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      dispatch(getUserNotificationsRequest());
    }, [dispatch]),
  );

  const notificationToRepeatOrder = useCallback(
    (item: NotificationType): RepeatOrder | null => {
      if (item.bookingId == null) {
        return null;
      }

      return visitFlatToRepeatOrder({
        duration: item.duration ?? 0,
        id: item.bookingId,
        price: item.price ?? 0,
        services: item.services,
      });
    },
    [],
  );

  const handleLeaveReviewPress = useCallback(
    (item: NotificationType) => {
      const order = notificationToRepeatOrder(item);
      if (order == null) {
        errorToast(t('COMMON:unknownError'));
        return;
      }

      navigation.navigate('LeaveFeedback', {order});
    },
    [navigation, notificationToRepeatOrder, t],
  );

  const handlePromoPress = useCallback(
    async (item: NotificationType) => {
      if (item.bookingId == null || repeatLoadingId != null) {
        return;
      }

      setRepeatLoadingId(item.id);
      try {
        const result = await dispatch(
          getBookingRepeatDetailsRequest(item.bookingId),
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
        setRepeatLoadingId(null);
      }
    },
    [dispatch, navigation, repeatLoadingId],
  );

  /** Meta row on green “upcoming” card (white / translucent). */
  const renderUpcomingMeta = (item: NotificationType) => {
    const hasDate = item.date != null;
    return (
      <View style={styles.metaRow}>
        {item.duration != null ? (
          <>
            <Text font={'I14'} style={styles.metaText}>
              {formatDurationMinutes(item.duration, t)}
            </Text>
            <View style={styles.dot} />
          </>
        ) : null}
        {item.price != null ? (
          <>
            <Text font={'I14'} style={styles.metaText}>
              {`${t('main:sar')} ${item.price}`}
            </Text>
            {hasDate ? <View style={styles.dot} /> : null}
          </>
        ) : null}
        {hasDate ? (
          <Text font={'I14'} style={styles.metaText}>
            {`${dayjs(item.date).format('MMMM DD')} ${dayjs(item.date).format(
              'HH:mm',
            )}`}
          </Text>
        ) : null}
      </View>
    );
  };

  /** Meta row on white “completed / summary” card (brown grey). */
  const renderCompletedSummaryMeta = (item: NotificationType) => {
    const hasDate = item.date != null;
    return (
      <View style={styles.summaryMetaRow}>
        {item.duration != null ? (
          <>
            <Text font={'I14'} style={styles.summaryMetaText}>
              {formatDurationMinutes(item.duration, t)}
            </Text>
            <View style={styles.summaryDot} />
          </>
        ) : null}
        {item.price != null ? (
          <>
            <Text font={'I14'} style={styles.summaryMetaText}>
              {`${t('main:sar')} ${item.price}`}
            </Text>
            {hasDate ? <View style={styles.summaryDot} /> : null}
          </>
        ) : null}
        {hasDate ? (
          <Text font={'I14'} style={styles.summaryMetaText}>
            {`${dayjs(item.date).format('MMMM DD')} ${dayjs(item.date).format(
              'HH:mm',
            )}`}
          </Text>
        ) : null}
      </View>
    );
  };

  const getUpcomingBadgeText = useCallback(
    (item: NotificationType): string | null => {
      if (item.date == null) {
        return null;
      }

      const diffMinutes = dayjs(item.date).diff(dayjs(), 'minute');
      if (diffMinutes <= 0) {
        return null;
      }

      const isArabic = i18n.language.startsWith('ar');
      const inPrefix = t('notifications:inPrefix');
      if (diffMinutes < 60) {
        const minutesCount = Math.max(1, diffMinutes);
        let unit = t(
          minutesCount === 1
            ? 'notifications:minuteSingle'
            : 'notifications:minutePlural',
        );
        if (isArabic && minutesCount === 2) {
          unit = t('notifications:minuteDual');
        }

        return `${inPrefix} ${minutesCount} ${unit}`;
      }

      const hoursCount = Math.ceil(diffMinutes / 60);
      let unit = t(
        hoursCount === 1
          ? 'notifications:hourSingle'
          : 'notifications:hourPlural',
      );
      if (isArabic && hoursCount === 2) {
        unit = t('notifications:hourDual');
      }

      return `${inPrefix} ${hoursCount} ${unit}`;
    },
    [i18n.language, t],
  );

  const renderItem: ListRenderItem<NotificationType> = ({item}) => {
    /**
     * API semantics (backend):
     * - `order` — completed booking summary + ask for review (has meta: date/duration/price).
     * - `reminder` — upcoming visit reminder (often only text + booking_id).
     * Figma “order” frame was visually “upcoming”; we map that to API `reminder`.
     */
    if (item.type === 'order') {
      return (
        <View style={styles.card}>
          <Text font={'I14Semibold'} style={styles.title}>
            {item.title}
          </Text>
          <Text font={'I12'} style={styles.body}>
            {item.text}
          </Text>
          {item.services.length > 0 ? (
            <Text font={'I14Semibold'} style={styles.summaryService}>
              {item.services.join(', ')}
            </Text>
          ) : null}
          {renderCompletedSummaryMeta(item)}
          <Button
            text={t('main:leaveAReview')}
            onPress={() => handleLeaveReviewPress(item)}
            containerStyle={styles.actionBtnContainer}
            style={styles.actionBtn}
          />
        </View>
      );
    }

    if (item.type === 'reminder') {
      const badgeText = getUpcomingBadgeText(item);
      return (
        <View style={styles.orderCard}>
          {badgeText != null ? (
            <View style={styles.orderBadge}>
              <Text font={'I12'} style={styles.orderBadgeText}>
                {badgeText}
              </Text>
            </View>
          ) : null}
          <View style={styles.orderTop}>
            <Text font={'I14Semibold'} style={styles.orderTitle}>
              {item.title}
            </Text>
            <Text font={'I12'} style={styles.orderBody}>
              {item.text}
            </Text>
          </View>
          <View style={styles.orderBottom}>
            {item.services.length > 0 ? (
              <Text font={'I14Semibold'} style={styles.orderService}>
                {item.services.join(', ')}
              </Text>
            ) : null}
            {renderUpcomingMeta(item)}
          </View>
        </View>
      );
    }

    if (item.type === 'promo') {
      return (
        <View style={styles.card}>
          <Text font={'I14Semibold'} style={styles.title}>
            {item.title}
          </Text>
          <Text font={'I12'} style={styles.body}>
            {item.text}
          </Text>
          <Button
            text={t('main:repeatAppointment')}
            onPress={() => handlePromoPress(item)}
            disabled={repeatLoadingId != null}
            loading={repeatLoadingId === item.id}
            containerStyle={styles.actionBtnContainer}
            style={styles.actionBtn}
          />
        </View>
      );
    }

    return null;
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text font={'I14'} color={'brownGrey'} style={styles.emptyText}>
        {t('notifications:empty')}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={list}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={[
          styles.listContent,
          list.length === 0 && styles.emptyList,
        ]}
      />
    </View>
  );
};

export default NotificationList;

const styles = StyleSheet.create((theme, rt) => ({
  actionBtn: {
    marginTop: 4,
    width: '100%',
  },
  actionBtnContainer: {
    height: 40,
  },
  body: {
    color: theme.text.brownGrey,
    marginTop: 8,
    textAlign: rt.rtl ? 'right' : 'left',
  },
  card: {
    backgroundColor: theme.background.white,
    borderRadius: 20,
    gap: 12,
    marginBottom: 12,
    padding: 16,
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  dot: {
    backgroundColor: theme.background.white,
    borderRadius: 2,
    height: 4,
    opacity: 0.42,
    width: 4,
  },
  emptyContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  emptyList: {
    flexGrow: 1,
  },
  emptyText: {
    textAlign: 'center',
  },
  listContent: {
    paddingBottom: rt.insets.bottom + 24,
    paddingTop: 16,
  },
  metaRow: {
    alignItems: 'center',
    flexDirection: rt.rtl ? 'row-reverse' : 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  metaText: {
    color: theme.background.white,
    opacity: 0.42,
  },
  orderBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 10,
    paddingBottom: 4,
    paddingHorizontal: 8,
    paddingTop: 5,
    position: 'absolute',
    top: 16,
    ...(rt.rtl ? {left: 14} : {right: 14}),
  },
  orderBadgeText: {
    color: theme.background.white,
  },
  orderBody: {
    color: theme.background.white,
    marginTop: 8,
    opacity: 0.42,
    textAlign: rt.rtl ? 'right' : 'left',
  },
  orderBottom: {
    alignItems: rt.rtl ? 'flex-end' : 'flex-start',
    gap: 8,
    width: '100%',
  },
  orderCard: {
    backgroundColor: theme.background.green,
    borderRadius: 20,
    gap: 12,
    marginBottom: 12,
    padding: 16,
    position: 'relative',
  },
  orderService: {
    color: theme.background.white,
    textAlign: rt.rtl ? 'right' : 'left',
  },
  orderTitle: {
    color: theme.background.white,
    textAlign: rt.rtl ? 'right' : 'left',
  },
  orderTop: {
    borderBottomWidth: 1,
    borderColor: '#F1EBDE',
    paddingBottom: 12,
  },
  summaryDot: {
    backgroundColor: theme.text.brownGrey,
    borderRadius: 2,
    height: 4,
    width: 4,
  },
  summaryMetaRow: {
    alignItems: 'center',
    flexDirection: rt.rtl ? 'row-reverse' : 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  summaryMetaText: {
    color: theme.text.brownGrey,
  },
  summaryService: {
    color: theme.text.green,
    marginTop: 8,
    textAlign: rt.rtl ? 'right' : 'left',
  },
  title: {
    color: theme.text.green,
    textAlign: rt.rtl ? 'right' : 'left',
  },
}));
