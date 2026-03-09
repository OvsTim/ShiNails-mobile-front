import {useCallback} from 'react';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {getSpecialistsDetailRequest} from 'appRedux/thunks';
import {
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
  const selectedSpecialist = useAppSelector(state =>
    forGroupBooking
      ? state.data.selectedSpecialist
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
        setSelectedSpecialist({
          description: specialist.description,
          id: specialist.id,
          name: specialist.name,
          photoUrl: specialist.photoUrl,
          rating: specialist.rating,
          title: specialist.title,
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
    forGroupBooking && selectedSpecialist?.id === params.id;

  const onLeaveFeedbackPress = () => {
    navigation.navigate('LeaveFeedback', {specialistId: params.id});
  };

  return {
    onBookPressed,
    onLeaveFeedbackPress,
    specialist,
    isHidden: forGroupBooking
      ? isHiddenInGroupBooking
      : selectedSpecialist != null && selectedSpecialist.id === params.id,
  };
};

export default useMasterDetailController;
