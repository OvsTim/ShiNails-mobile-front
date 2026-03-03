import {useCallback} from 'react';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {getSpecialistsDetailRequest} from 'appRedux/thunks';
import {
  addGroupBookingSpecialist,
  setEditSelectedSpecialist,
  setSelectedSpecialist,
} from 'appRedux/UserDataSlice.ts';
import {RootStackParamList} from 'navigation/paramList.ts';

const useMasterDetailController = (
  params: RootStackParamList['MasterDetail'],
) => {
  const forGroupBooking = params?.forGroupBooking === true;
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const specialist = useAppSelector(state =>
    state.data.specialistFullMap && state.data.specialistFullMap[params.id]
      ? state.data.specialistFullMap[params.id]
      : undefined,
  );
  const isEdit = useAppSelector(state => state.data.isEdit);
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

  useFocusEffect(
    useCallback(() => {
      dispatch(getSpecialistsDetailRequest(params.id));
    }, [params.id]),
  );

  const onBookPressed = () => {
    if (!specialist) return;
    if (forGroupBooking) {
      dispatch(
        addGroupBookingSpecialist({
          id: specialist.id,
          name: specialist.name,
          photoUrl: specialist.photoUrl,
          rating: specialist.rating,
          title: specialist.title,
          description: specialist.description,
          ...(specialist.gallery && {gallery: specialist.gallery}),
        }),
      );
      navigation.goBack();
      return;
    }
    if (isEdit) {
      dispatch(setEditSelectedSpecialist(specialist));
      navigation.goBack();
    } else {
      dispatch(setSelectedSpecialist(specialist));
      navigation.navigate('AllServices', {categoryId: undefined});
    }
  };

  const isHiddenInGroupBooking =
    forGroupBooking &&
    groupBookingSelectedSpecialists.some(s => s.id === params.id);

  return {
    onBookPressed,
    specialist,
    isHidden: forGroupBooking
      ? isHiddenInGroupBooking
      : selectedSpecialist != null && selectedSpecialist.id === params.id,
  };
};

export default useMasterDetailController;
