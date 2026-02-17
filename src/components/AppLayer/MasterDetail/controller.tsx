import {useCallback} from 'react';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {getSpecialistsDetailRequest} from 'appRedux/thunks';
import {RootStackParamList} from 'navigation/paramList.ts';

const useMasterDetailController = (
  params: RootStackParamList['MasterDetail'],
) => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const specialist = useAppSelector(state =>
    state.data.specialistFullMap && state.data.specialistFullMap[params.id]
      ? state.data.specialistFullMap[params.id]
      : undefined,
  );

  useFocusEffect(
    useCallback(() => {
      dispatch(getSpecialistsDetailRequest(params.id));
    }, [params.id]),
  );

  return {
    specialist,
  };
};

export default useMasterDetailController;
