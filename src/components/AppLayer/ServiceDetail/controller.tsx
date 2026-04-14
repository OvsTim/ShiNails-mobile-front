import {useCallback, useState} from 'react';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {ReviewListItem} from 'api/types';
import {getServiceDetailRequest, getServiceReviewsRequest} from 'appRedux/thunks';
import {addEditService, addService} from 'appRedux/UserDataSlice.ts';
import {useToast} from 'context';
import {useIsAnonymous} from 'hooks';
import {
  allServicesClearEditFlowParams,
  RootStackParamList,
} from 'navigation/paramList.ts';
import {useTranslation} from 'react-i18next';

const useServiceDetailController = (
  params: RootStackParamList['ServiceDetail'],
) => {
  const forGroupBooking = params?.forGroupBooking === true;
  const fromMainRecommended = params?.fromMainRecommended === true;
  const dispatch = useAppDispatch();
  const {t: tCommon} = useTranslation(['common']);
  const {showToast} = useToast();
  const isAnonymous = useIsAnonymous();
  const service = useAppSelector(state =>
    state.data.serviceFullMap && state.data.serviceFullMap[params.id]
      ? state.data.serviceFullMap[params.id]
      : undefined,
  );
  const isEdit = useAppSelector(state => state.data.isEdit);
  const [reviews, setReviews] = useState<ReviewListItem[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const selectedServices = useAppSelector(state =>
    forGroupBooking
      ? state.data.selectedServices
      : isEdit
      ? state.data.editServices
      : state.data.selectedServices,
  );
  const navigation = useNavigation();

  useFocusEffect(
    useCallback(() => {
      dispatch(getServiceDetailRequest(params.id));

      let cancelled = false;
      setReviewsLoading(true);
      dispatch(getServiceReviewsRequest(params.id))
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

  const isAlreadyAdded = (selectedServices || []).some(
    selectedService => selectedService.id === params.id,
  );

  const onBookPressed = () => {
    if (isAnonymous && !forGroupBooking) {
      showToast(tCommon('authorizationRequired'), 'warn');
      navigation.navigate('TabStack', {screen: 'Profile'});
      return;
    }

    if (!service) {
      return;
    }

    if (isAlreadyAdded) {
      return;
    }

    if (forGroupBooking) {
      dispatch(addService(service));
      navigation.goBack();
      return;
    }

    if (isEdit) {
      dispatch(addEditService(service));
      navigation.goBack();
      return;
    }

    dispatch(addService(service));
    if (fromMainRecommended) {
      navigation.replace('AllServices', {
        categoryId: undefined,
        ...allServicesClearEditFlowParams,
      });
    } else {
      navigation.goBack();
    }
  };

  return {
    isAlreadyAdded,
    onBookPressed,
    reviews,
    reviewsLoading,
    service,
  };
};

export default useServiceDetailController;
