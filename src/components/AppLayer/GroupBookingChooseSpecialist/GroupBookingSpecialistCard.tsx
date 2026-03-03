import {FC, useCallback, useEffect, useState} from 'react';
import {Image, TouchableOpacity, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {Specialist} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {getBookingSlotsRequest} from 'appRedux/thunks';
import {
  addGroupBookingSpecialist,
  removeGroupBookingSpecialist,
  setGroupBookingSpecialistSlot,
} from 'appRedux/UserDataSlice.ts';
import {Text} from 'common/components';
import {hitSlop} from 'common/constants.ts';
import {useTranslation} from 'react-i18next';
import dayjs from 'dayjs';
import {StyleSheet} from 'react-native-unistyles';
import {getImagePath} from 'utils/images.ts';
import CheckOff from 'assets/svg/CheckOff.tsx';
import CheckOn from 'assets/svg/CheckOn.tsx';
import Info from 'assets/svg/Info.tsx';
import Star from 'assets/svg/Star.tsx';

/** Grid of slot labels to show (available from API, rest disabled). */
const SLOT_OPTIONS = [
  '09:00',
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
];

type Props = {
  specialist: Specialist;
};

const GroupBookingSpecialistCard: FC<Props> = ({specialist}) => {
  const {t} = useTranslation(['groupBooking', 'selectDateAndTime']);
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const selectedSpecialists = useAppSelector(
    state => state.data.groupBookingSelectedSpecialists ?? [],
  );
  const groupBookingSelectedServices = useAppSelector(
    state => state.data.groupBookingSelectedServices ?? [],
  );
  const specialistSlots = useAppSelector(
    state => state.data.groupBookingSpecialistSlots ?? {},
  );
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);

  const totalDuration = groupBookingSelectedServices.length
    ? groupBookingSelectedServices.reduce((sum, s) => sum + (s.duration ?? 0), 0)
    : 60;
  const slotsDate = dayjs().format('YYYY-MM-DD');

  useEffect(() => {
    setSlotsLoading(true);
    dispatch(
      getBookingSlotsRequest({
        date: slotsDate,
        specialistId: specialist.id,
        totalDuration,
      }),
    )
      .then(unwrapResult)
      .then(res => setAvailableSlots(res.slots ?? []))
      .catch(() => setAvailableSlots([]))
      .finally(() => setSlotsLoading(false));
  }, [dispatch, slotsDate, specialist.id, totalDuration]);

  const isSelected = selectedSpecialists.some(s => s.id === specialist.id);
  const selectedSlot = specialistSlots[specialist.id];

  const onToggleSelect = useCallback(() => {
    if (isSelected) {
      dispatch(removeGroupBookingSpecialist(specialist.id));
    } else {
      dispatch(addGroupBookingSpecialist(specialist));
    }
  }, [dispatch, isSelected, specialist.id]);

  const onSlotPress = useCallback(
    (time: string) => {
      if (!availableSlots.includes(time)) return;
      dispatch(setGroupBookingSpecialistSlot({specialistId: specialist.id, slot: time}));
    },
    [availableSlots, dispatch, specialist.id],
  );

  return (
    <View style={styles.card}>
      <Image
        style={styles.avatar}
        source={{uri: getImagePath(specialist.photoUrl)}}
      />
      <View style={styles.content}>
        <View style={styles.topRow}>
          <View style={styles.nameRow}>
            <Text font={'I14Semibold'} style={styles.name}>
              {specialist.name}
            </Text>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('MasterDetail', {
                  id: specialist.id,
                  forGroupBooking: true,
                })
              }
              hitSlop={hitSlop}>
              <Info />
            </TouchableOpacity>
          </View>
          <TouchableOpacity onPress={onToggleSelect} hitSlop={hitSlop}>
            {isSelected ? (
              <CheckOn width={24} height={24} />
            ) : (
              <CheckOff width={24} height={24} />
            )}
          </TouchableOpacity>
        </View>
        <View style={styles.subtitleRow}>
          <Text font={'I12'} style={styles.subtitle} numberOfLines={1}>
            {specialist.title}
          </Text>
          <View style={styles.ratingRow}>
            <Star style={styles.star} />
            <Text font={'I12'}>{specialist.rating}</Text>
          </View>
        </View>
        <View style={styles.timeSection}>
          <Text font={'I12'} style={styles.nearestTimeCaption}>
            {t('groupBooking:nearestTime')}
          </Text>
          {slotsLoading ? (
            <Text font={'I12'} style={styles.nearestTimeCaption}>
              …
            </Text>
          ) : availableSlots.length === 0 ? (
            <Text font={'I12'} style={styles.nearestTimeCaption}>
              {t('selectDateAndTime:noTimeSlots')}
            </Text>
          ) : (
            <View style={styles.timeRow}>
              {SLOT_OPTIONS.map(time => {
                const available = availableSlots.includes(time);
                const selected = selectedSlot === time;
                const slotContent = (
                  <Text
                    font={'I14'}
                    style={[
                      selected
                        ? styles.timeSlotTextSelected
                        : available
                          ? styles.timeSlotText
                          : styles.timeSlotTextUnavailable,
                    ]}>
                    {time}
                  </Text>
                );
                if (available) {
                  return (
                    <TouchableOpacity
                      key={time}
                      onPress={() => onSlotPress(time)}
                      style={[
                        styles.timeSlot,
                        selected && styles.timeSlotSelected,
                      ]}
                      activeOpacity={0.7}>
                      {slotContent}
                    </TouchableOpacity>
                  );
                }
                return (
                  <View
                    key={time}
                    style={[
                      styles.timeSlot,
                      styles.timeSlotUnavailable,
                    ]}>
                    {slotContent}
                  </View>
                );
              })}
            </View>
          )}
          <Text font={'I14Semibold'} style={styles.otherTime}>
            {t('groupBooking:otherTime')}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default GroupBookingSpecialistCard;

const styles = StyleSheet.create((theme, rt) => ({
  avatar: {
    borderRadius: 31,
    height: 62,
    width: 62,
  },
  card: {
    borderBottomWidth: 1,
    borderColor: '#F1EBDE',
    flexDirection: 'row',
    marginHorizontal: 16,
    paddingVertical: 16,
  },
  content: {
    flex: 1,
    gap: 12,
    marginLeft: 16,
  },
  name: {
    color: theme.text.green,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  nearestTimeCaption: {
    color: theme.text.brownGrey,
  },
  otherTime: {
    color: theme.text.green,
  },
  ratingRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 5,
  },
  star: {
    marginBottom: 2,
  },
  subtitle: {
    color: theme.text.brownGrey,
    flex: 1,
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    alignSelf: 'stretch',
  },
  timeSection: {
    gap: 8,
  },
  timeSlot: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.background.white,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    minWidth: 62,
    height: 40,
  },
  timeSlotSelected: {
    backgroundColor: theme.text.green,
  },
  timeSlotUnavailable: {
    opacity: 0.44,
  },
  timeSlotText: {
    color: theme.text.black,
  },
  timeSlotTextSelected: {
    color: theme.text.white,
  },
  timeSlotTextUnavailable: {
    color: theme.text.brownGrey,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderColor: '#F1EBDE',
    paddingBottom: 12,
  },
}));
