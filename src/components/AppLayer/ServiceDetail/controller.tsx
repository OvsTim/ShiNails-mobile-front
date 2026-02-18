import {useCallback} from 'react';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {getServiceDetailRequest} from 'appRedux/thunks';
import {addService} from 'appRedux/UserDataSlice.ts';
import {RootStackParamList} from 'navigation/paramList.ts';

const useServiceDetailController = (
  params: RootStackParamList['ServiceDetail'],
) => {
  const dispatch = useAppDispatch();
  const service = useAppSelector(state =>
    state.data.serviceFullMap && state.data.serviceFullMap[params.id]
      ? state.data.serviceFullMap[params.id]
      : undefined,
  );
  const selectedSpecialist = useAppSelector(
    state => state.data.selectedSpecialist,
  );
  const navigation = useNavigation();

  useFocusEffect(
    useCallback(() => {
      dispatch(getServiceDetailRequest(params.id));
    }, [dispatch, params.id]),
  );

  const onBookPressed = () => {
    if (!service) {
      return;
    }

    dispatch(addService(service));
    if (selectedSpecialist) {
      navigation.navigate('SelectDateTime');
    } else {
      navigation.navigate('AllMasters');
    }
  };

  return {
    onBookPressed,
    service,
  };
};

export default useServiceDetailController;
