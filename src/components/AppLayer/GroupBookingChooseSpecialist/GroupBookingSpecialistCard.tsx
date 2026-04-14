import {FC, useCallback} from 'react';
import {TouchableOpacity, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {Specialist} from 'api/types';
import type {VisitSlot} from 'appRedux/UserDataSlice.ts';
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
};

const GroupBookingSpecialistCard: FC<Props> = ({
  specialist,
  toggleSpecialist,
  getSlotForSpecialist,
}) => {
  const {t} = useTranslation('groupBooking');
  const navigation = useNavigation();
  const slot = getSlotForSpecialist(specialist.id);
  const isSelected = slot != null;
  const hasDate = isSelected && slot.appointmentDate?.trim() !== '';
  const hasTitle = specialist.title?.trim().length > 0;
  const hasRating = Number.isFinite(specialist.rating);

  const onToggleSelect = useCallback(() => {
    toggleSpecialist(specialist);
  }, [specialist, toggleSpecialist]);

  const onSelectTimePress = useCallback(() => {
    navigation.navigate('SelectDateTime', {
      forGroupBookingSpecialistId: specialist.id,
    });
  }, [navigation, specialist.id]);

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
            {hasDate ? (
              <Text font={'I14'} style={styles.dateText}>
                {dayjs(slot.appointmentDate).format('MMM D, HH:mm')}
              </Text>
            ) : null}
            <TouchableOpacity onPress={onSelectTimePress} hitSlop={hitSlop}>
              <Text font={'I14Semibold'} style={styles.selectTime}>
                {hasDate ? t('changeTime') : t('selectTime')}
              </Text>
            </TouchableOpacity>
          </>
        )}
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
  dateText: {
    color: theme.text.brownGrey,
  },
  name: {
    color: theme.text.green,
  },
  nameRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  ratingRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 5,
  },
  selectTime: {
    color: theme.text.green,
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
