import {Image, TouchableOpacity, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {Specialist} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {
  addGroupBookingSpecialist,
  removeGroupBookingSpecialist,
  setEditSelectedSpecialist,
  setSelectedSpecialist,
} from 'appRedux/UserDataSlice.ts';
import {Text} from 'common/components';
import {hitSlop} from 'common/constants.ts';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import {getImagePath} from 'utils/images.ts';
import Info from '../../../assets/svg/Info.tsx';
import Star from '../../../assets/svg/Star.tsx';

type Props = {
  specialist: Specialist;
  isAllMasters?: boolean;
  isEditVisit?: boolean;
  /** When true, selected state is not shown (no opacity). Use on AllServices preview. */
  disableSelectedOpacity?: boolean;
  /** When true, use group booking state and MasterDetail with forGroupBooking. Used in group booking flow. */
  forGroupBooking?: boolean;
  onEditMasterSelect?: (specialist: Specialist) => void;
  onMasterSelectAndReturn?: () => void;
};

const MasterCard = ({
  specialist,
  isAllMasters = false,
  isEditVisit = false,
  disableSelectedOpacity = false,
  forGroupBooking = false,
  onEditMasterSelect,
  onMasterSelectAndReturn,
}: Props) => {
  const {t} = useTranslation(['main']);
  const dispatch = useAppDispatch();
  const isEdit = useAppSelector(state => state.data.isEdit || false);
  const groupBookingSelectedSpecialists = useAppSelector(
    state => state.data.groupBookingSelectedSpecialists ?? [],
  );
  const selectedSpecialist = useAppSelector(state =>
    forGroupBooking
      ? undefined
      : isEdit
        ? state.data.editSelectedSpecialist
        : state.data.selectedSpecialist,
  );
  const navigation = useNavigation();
  const isSelected =
    !disableSelectedOpacity &&
    (forGroupBooking
      ? groupBookingSelectedSpecialists.some(s => s.id === specialist.id)
      : selectedSpecialist !== undefined &&
        selectedSpecialist.id === specialist.id);
  return (
    <View
      key={specialist.id}
      style={
        isEditVisit || !isSelected ? styles.container : [styles.container, styles.selected]
      }>
      <Image
        style={styles.avatar}
        source={{uri: getImagePath(specialist.photoUrl)}}
      />
      <View style={styles.txtColumn}>
        <View style={styles.firstRow}>
          <Text font={'I14Semibold'} style={styles.title}>
            {specialist.name}
          </Text>
          {!isEdit || forGroupBooking ? (
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('MasterDetail', {
                  id: specialist.id,
                  ...(forGroupBooking ? {forGroupBooking: true} : {}),
                })
              }
              hitSlop={hitSlop}>
              <Info />
            </TouchableOpacity>
          ) : null}
        </View>
        <View style={styles.secondRow}>
          <Text font={'I12'} style={styles.subtitle}>
            {specialist.title}
          </Text>
          <View style={styles.ratingRow}>
            <Star style={{marginBottom: 2}} />
            <Text font={'I12'}>{specialist.rating}</Text>
          </View>
        </View>

        <TouchableOpacity
          onPress={() => {
            if (forGroupBooking) {
              const inList = groupBookingSelectedSpecialists.some(
                s => s.id === specialist.id,
              );
              if (inList) {
                dispatch(removeGroupBookingSpecialist(specialist.id));
              } else {
                dispatch(addGroupBookingSpecialist(specialist));
              }
              return;
            }
            if (isEdit && isAllMasters && onEditMasterSelect) {
              onEditMasterSelect(specialist);
            } else if (isEdit && isAllMasters) {
              if (
                selectedSpecialist &&
                specialist.id === selectedSpecialist.id
              ) {
                dispatch(setEditSelectedSpecialist(undefined));
              } else dispatch(setEditSelectedSpecialist(specialist));
            } else if (isEdit && !isAllMasters) {
              navigation.navigate('AllMasters');
            } else if (
              selectedSpecialist &&
              specialist.id === selectedSpecialist.id
            ) {
              dispatch(setSelectedSpecialist(undefined));
            } else {
              dispatch(setSelectedSpecialist(specialist));
              onMasterSelectAndReturn?.();
            }
          }}>
          <Text style={styles.select} font={'I14Semibold'}>
            {isEdit ? t('main:change') : t('main:select')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default MasterCard;

const styles = StyleSheet.create((theme, rt) => ({
  avatar: {borderRadius: 31, height: 62, width: 62},
  container: {
    borderBottomWidth: 1,
    borderColor: '#F1EBDE',
    flexDirection: 'row',
    marginHorizontal: 16,
    paddingVertical: 16,
  },
  firstRow: {flexDirection: 'row', justifyContent: 'space-between'},
  ratingRow: {alignItems: 'center', flexDirection: 'row', gap: 5},
  secondRow: {flexDirection: 'row', justifyContent: 'space-between'},
  select: {color: theme.text.green, marginTop: 3},
  selected: {opacity: 0.5},
  subtitle: {color: theme.text.brownGrey, width: '80%'},
  title: {color: theme.text.green},
  txtColumn: {gap: 5, marginLeft: 16, width: '77%'},
}));
