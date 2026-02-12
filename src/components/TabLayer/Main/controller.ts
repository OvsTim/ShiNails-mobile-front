import {useCallback} from 'react';
import {useFocusEffect} from '@react-navigation/native';
import {Category, Service, Specialist} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {getCategoriesRequest, getMainDashboardRequest} from 'appRedux/thunks';
import {useTranslation} from 'react-i18next';

const EMPTY_STATE: Array<Category> = [];
const EMPTY_STATE_RECOMMENDED: Array<Service> = [];
const EMPTY_STATE_Masters: Array<Specialist> = [];
const useMainController = () => {
  const dispatch = useAppDispatch();
  const categories = useAppSelector(
    state => state.data.categories || EMPTY_STATE,
  );
  const recommended = useAppSelector(
    state => state.data.recommendedServices || EMPTY_STATE_RECOMMENDED,
  );
  const masters = useAppSelector(
    state => state.data.specialists || EMPTY_STATE_Masters,
  );
  const currentOrder = useAppSelector(state => state.data.currentOrder)
  const repeatOrder = useAppSelector(state => state.data.repeatOrder)

  const user = useAppSelector(state => state.data.user);

  const {t} = useTranslation(['main']);

  useFocusEffect(
    useCallback(() => {
      dispatch(getMainDashboardRequest());
    }, [dispatch]),
  );

  return {
    user,
    categories,
    recommended,
    currentOrder,
    repeatOrder,
    masters,
  };
};

export default useMainController;
