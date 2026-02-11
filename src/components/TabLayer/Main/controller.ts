import {useCallback} from 'react';
import {useFocusEffect} from '@react-navigation/native';
import {Category} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {getCategoriesRequest} from 'appRedux/thunks';
import {useTranslation} from 'react-i18next';

const EMPTY_STATE: Array<Category> = [];
const useMainController = () => {
  const dispatch = useAppDispatch();
  const categories = useAppSelector(
    state => state.data.categories || EMPTY_STATE,
  );
  const user = useAppSelector(state => state.data.user);

  const {t} = useTranslation(['main']);

  useFocusEffect(
    useCallback(() => {
      dispatch(getCategoriesRequest());
    }, [dispatch]),
  );

  return {
    user,
    categories,
  };
};

export default useMainController;
