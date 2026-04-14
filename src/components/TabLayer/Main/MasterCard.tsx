import {TouchableOpacity, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {Specialist} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import type {VisitSlot} from 'appRedux/UserDataSlice.ts';
import {
  setEditSelectedSpecialist,
  setSelectedSpecialist,
} from 'appRedux/UserDataSlice.ts';
import {NetworkImage, Text} from 'common/components';
import {hitSlop} from 'common/constants.ts';
import {useToast} from 'context';
import {useIsAnonymous} from 'hooks';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import Images from '../../../assets/images';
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
  onMasterSelectAndReturn?: (specialist: Specialist) => void;
  /** Multi-select (AllMasters create): get slot for specialist to show selected state */
  getSlotForSpecialist?: (specialistId: number) => VisitSlot | undefined;
  /** Multi-select (AllMasters create): toggle add/remove/replace master */
  onToggleMasterForSlots?: (specialist: Specialist) => void;
};

const MasterCard = ({
  specialist,
  isAllMasters = false,
  isEditVisit = false,
  disableSelectedOpacity = false,
  forGroupBooking = false,
  onEditMasterSelect,
  onMasterSelectAndReturn,
  getSlotForSpecialist,
  onToggleMasterForSlots,
}: Props) => {
  const {t} = useTranslation(['main']);
  const {t: tCommon} = useTranslation(['common']);
  const {showToast} = useToast();
  const isAnonymous = useIsAnonymous();
  const dispatch = useAppDispatch();
  const isEdit = useAppSelector(state => state.data.isEdit || false);
  const selectedSpecialist = useAppSelector(state =>
    forGroupBooking
      ? state.data.selectedSpecialist
      : isEdit
      ? state.data.editSelectedSpecialist
      : state.data.selectedSpecialist,
  );
  const navigation = useNavigation();

  const isInSlots =
    getSlotForSpecialist != null && getSlotForSpecialist(specialist.id) != null;
  const isSelected =
    !disableSelectedOpacity &&
    (onToggleMasterForSlots != null
      ? isInSlots
      : forGroupBooking
      ? selectedSpecialist?.id === specialist.id
      : selectedSpecialist !== undefined &&
        selectedSpecialist.id === specialist.id);
  const hasTitle = specialist.title?.trim().length > 0;
  const hasRating = Number.isFinite(specialist.rating);

  return (
    <View
      key={specialist.id}
      style={
        isEditVisit || !isSelected
          ? styles.container
          : [styles.container, styles.selected]
      }>
      <NetworkImage
        style={styles.avatar}
        source={{uri: specialist.photoUrl ?? ''}}
        priority={isAllMasters ? 'low' : 'normal'}
        defaultSource={Images.master_ph}
        fallback={isAllMasters}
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
        {!isEditVisit ? (
          <View style={styles.secondRow}>
            {hasTitle ? (
              <Text font={'I12'} style={styles.subtitle} numberOfLines={1}>
                {specialist.title}
              </Text>
            ) : null}
            {hasRating ? (
              <View style={styles.ratingRow}>
                <Star style={{marginBottom: 2}} />
                <Text font={'I12'}>{specialist.rating}</Text>
              </View>
            ) : null}
          </View>
        ) : null}

        <TouchableOpacity
          onPress={() => {
            if (isAnonymous && !forGroupBooking) {
              showToast(tCommon('authorizationRequired'), 'warn');
              navigation.navigate('TabStack', {screen: 'Profile'});
              return;
            }

            if (onToggleMasterForSlots != null) {
              onToggleMasterForSlots(specialist);
              return;
            }

            if (forGroupBooking) {
              if (selectedSpecialist?.id === specialist.id) {
                dispatch(setSelectedSpecialist(undefined));
              } else {
                dispatch(setSelectedSpecialist(specialist));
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
              onMasterSelectAndReturn?.(specialist);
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
