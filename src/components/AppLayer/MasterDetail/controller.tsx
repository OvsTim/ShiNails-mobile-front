import {useCallback, useState} from 'react';
import {
  StackActions,
  useFocusEffect,
  useNavigation,
} from '@react-navigation/native';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {ReviewListItem} from 'api/types';
import {getMasterReviewsRequest, getSpecialistsDetailRequest} from 'appRedux/thunks';
import {
  setEditSelectedSpecialist,
  setSelectedSpecialist,
} from 'appRedux/UserDataSlice.ts';
import {useToast} from 'context';
import {useIsAnonymous} from 'hooks';
import {
  allServicesClearEditFlowParams,
  RootStackParamList,
} from 'navigation/paramList.ts';
import {useTranslation} from 'react-i18next';

const useMasterDetailController = (
  params: RootStackParamList['MasterDetail'],
) => {
  const forGroupBooking = params?.forGroupBooking === true;
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const {t: tCommon} = useTranslation(['common']);
  const {showToast} = useToast();
  const isAnonymous = useIsAnonymous();
  const specialist = useAppSelector(state =>
    state.data.specialistFullMap && state.data.specialistFullMap[params.id]
      ? state.data.specialistFullMap[params.id]
      : undefined,
  );
  const isEdit = useAppSelector(state => state.data.isEdit);
  const [reviews, setReviews] = useState<ReviewListItem[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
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

      let cancelled = false;
      setReviewsLoading(true);
      dispatch(getMasterReviewsRequest(params.id))
        .unwrap()
        .then(data => {
          if (!cancelled) {
            setReviews(data);
          }
        })
        .catch(() => {
          if (!cancelled) {
            setReviews([]);
          }
        })
        .finally(() => {
          if (!cancelled) {
            setReviewsLoading(false);
          }
        });

      return () => {
        cancelled = true;
      };
    }, [dispatch, params.id]),
  );

  const onBookPressed = () => {
    if (isAnonymous && !forGroupBooking) {
      showToast(tCommon('authorizationRequired'), 'warn');
      navigation.navigate('TabStack', {screen: 'Profile'});
      return;
    }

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
      navigation.dispatch(
        StackActions.push('AllServices', {
          categoryId: undefined,
          masterIds: [specialist.id],
          masterFirst: true,
          ...allServicesClearEditFlowParams,
        }),
      );
    }
  };

  const isHiddenInGroupBooking =
    forGroupBooking && selectedSpecialist?.id === params.id;

  return {
    onBookPressed,
    reviews,
    reviewsLoading,
    specialist,
    isHidden: forGroupBooking
      ? isHiddenInGroupBooking
      : selectedSpecialist != null && selectedSpecialist.id === params.id,
  };
};

export default useMasterDetailController;
