import {FC, useCallback, useMemo} from 'react';
import {
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {Specialist} from 'api/types';
import type {VisitSlot} from 'appRedux/UserDataSlice.ts';
import type {SpecialistSlotState} from 'AppLayer/GroupBookingChooseSpecialist/controller.tsx';
import {NetworkImage, Text} from 'common/components';
import {hitSlop} from 'common/constants.ts';
import dayjs from 'dayjs';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import CheckOff from '../../../assets/svg/CheckOff.tsx';
import CheckOn from '../../../assets/svg/CheckOn.tsx';
import Info from '../../../assets/svg/Info.tsx';
import Star from '../../../assets/svg/Star.tsx';

type Props = {
  specialist: Specialist;
  toggleSpecialist: (specialist: Specialist) => void;
  getSlotForSpecialist: (specialistId: number) => VisitSlot | undefined;
  slotState: SpecialistSlotState | undefined;
  onSelectSlotTime: (
    specialistId: number,
    timeHHmm: string,
    dateYmd: string,
  ) => void;
  onOtherTime: (specialistId: number) => void;
};

const GroupBookingSpecialistCard: FC<Props> = ({
  specialist,
  toggleSpecialist,
  getSlotForSpecialist,
  slotState,
  onSelectSlotTime,
  onOtherTime,
}) => {
  const {t} = useTranslation('groupBooking');
  const navigation = useNavigation();
  const slot = getSlotForSpecialist(specialist.id);
  const isSelected = slot != null;
  const hasTitle = specialist.title?.trim().length > 0;
  const hasRating = Number.isFinite(specialist.rating);

  const selectedTimeHHmm = useMemo(() => {
    const raw = slot?.appointmentDate?.trim();
    if (!raw) return undefined;
    const d = dayjs(raw);
    return d.isValid() ? d.format('HH:mm') : undefined;
  }, [slot?.appointmentDate]);

  const nearestLabelDate = useMemo(() => {
    if (!slotState?.displayDateYmd) return '';
    return dayjs(slotState.displayDateYmd).format('MMMM D');
  }, [slotState?.displayDateYmd]);

  const onToggleSelect = useCallback(() => {
    toggleSpecialist(specialist);
  }, [specialist, toggleSpecialist]);

  const handleChipPress = useCallback(
    (timeHHmm: string) => {
      if (!slotState?.displayDateYmd) return;
      onSelectSlotTime(specialist.id, timeHHmm, slotState.displayDateYmd);
    },
    [onSelectSlotTime, slotState?.displayDateYmd, specialist.id],
  );

  return (
    <View style={styles.card}>
      <NetworkImage
        style={styles.avatar}
        source={{uri: specialist.photoUrl ?? ''}}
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
                  forGroupBooking: true,
                  id: specialist.id,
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
          {hasTitle ? (
            <Text font={'I12'} style={styles.subtitle} numberOfLines={1}>
              {specialist.title}
            </Text>
          ) : null}
          {hasRating ? (
            <View style={styles.ratingRow}>
              <Star style={styles.star} />
              <Text font={'I12'}>{specialist.rating}</Text>
            </View>
          ) : null}
        </View>
        {isSelected && (
          <>
            {slotState && nearestLabelDate.length > 0 ? (
              <Text font={'I14'} style={styles.nearestTimeCaption}>
                {t('nearestTime', {date: nearestLabelDate})}
              </Text>
            ) : null}
            {!slotState || slotState.loading ? (
              <View style={styles.slotsLoading}>
                <ActivityIndicator />
              </View>
            ) : (
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chipsRow}>
                {(slotState?.slots ?? []).map(timeHHmm => {
                  const isActive = selectedTimeHHmm === timeHHmm;
                  return (
                    <TouchableOpacity
                      key={timeHHmm}
                      onPress={() => handleChipPress(timeHHmm)}
                      style={
                        isActive ? styles.chipActive : styles.chipDefault
                      }
                      activeOpacity={0.85}>
                      <Text
                        font={'I14'}
                        style={
                          isActive ? styles.chipTextActive : styles.chipText
                        }>
                        {timeHHmm}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            )}
            <TouchableOpacity
              onPress={() => onOtherTime(specialist.id)}
              hitSlop={hitSlop}
              disabled={!slotState || slotState.loading}>
              <Text font={'I14Semibold'} style={styles.otherTime}>
                {t('otherTime')}
              </Text>
            </TouchableOpacity>
          </>
        )}
      </View>
    </View>
  );
};

export default GroupBookingSpecialistCard;

const styles = StyleSheet.create(theme => ({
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
  chipActive: {
    backgroundColor: theme.background.green,
    borderRadius: 8,
    marginRight: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipDefault: {
    backgroundColor: theme.background.white,
    borderColor: '#F1EBDE',
    borderRadius: 8,
    borderWidth: 1,
    marginRight: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipText: {
    color: theme.text.green,
  },
  chipTextActive: {
    color: theme.text.white,
  },
  chipsRow: {
    flexDirection: 'row',
    flexGrow: 0,
    gap: 0,
    paddingVertical: 4,
  },
  content: {
    flex: 1,
    gap: 10,
    marginLeft: 16,
  },
  name: {
    color: theme.text.green,
  },
  nameRow: {
    alignItems: 'center',
    flexDirection: 'row',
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
  slotsLoading: {
    paddingVertical: 8,
  },
  star: {
    marginBottom: 2,
  },
  subtitle: {
    color: theme.text.brownGrey,
    flex: 1,
  },
  subtitleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  topRow: {
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderColor: '#F1EBDE',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 12,
  },
}));
