import {useCallback, useState} from 'react';
import {useFocusEffect} from '@react-navigation/native';
import {Category, Service, Specialist} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {selectUserPersonal} from 'appRedux/selectors/profile';
import {getMainDashboardRequest} from 'appRedux/thunks';
import {
  resetBookingSelectionState,
  resetEditState,
} from 'appRedux/UserDataSlice.ts';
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
  const currentOrder = useAppSelector(state => state.data.currentOrder);
  const repeatOrder = useAppSelector(state => state.data.repeatOrder);
  const selectedServices = useAppSelector(state => state.data.selectedServices);

  const user = useAppSelector(selectUserPersonal);
  const [isDashboardLoaded, setIsDashboardLoaded] = useState(false);

  useFocusEffect(
    useCallback(() => {
      dispatch(resetEditState());
      dispatch(resetBookingSelectionState());
      dispatch(getMainDashboardRequest()).finally(() => {
        setIsDashboardLoaded(true);
      });
    }, [dispatch]),
  );

  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = () => {
    if (refreshing) return;
    setRefreshing(true);
    dispatch(getMainDashboardRequest())
      .then(_ => {})
      .catch(er => console.log(er))
      .finally(() => setRefreshing(false));
  };

  return {
    categories,
    currentOrder,
    isDashboardLoaded,
    masters,
    onRefresh,
    recommended,
    refreshing,
    repeatOrder,
    selectedServices,
    user,
  };
};

export default useMainController;
