import {useCallback, useState} from 'react';
import {RouteProp} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {unwrapResult} from '@reduxjs/toolkit';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {
  fetchPostsList,
  fetchPostsWithError,
  fetchPostsWithValidationError,
} from 'appRedux/thunks';
import {RootStackParamList} from 'navigation/Navigator.tsx';

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'ApiDemo'>;
  route: RouteProp<RootStackParamList, 'ApiDemo'>;
};

const useApiDemoController = () => {
  const dispatch = useAppDispatch();
  // const navigation = useNavigation<Props['navigation']>();
  // const route = useRoute<Props['route']>();

  const [loading, setLoading] = useState<'good' | 'bad' | 'validation' | null>(
    null,
  );
  const posts = useAppSelector(state => state.data.posts);

  const onPressLoad = useCallback(
    (variant: 'good' | 'bad' | 'validation') => {
      let action;
      switch (variant) {
        default:
        case 'good':
          action = dispatch(fetchPostsList());
          break;
        case 'bad':
          action = dispatch(fetchPostsWithError());

          break;
        case 'validation':
          action = dispatch(fetchPostsWithValidationError());
          break;
      }

      setLoading(variant);
      action.then(unwrapResult).finally(() => {
        setLoading(null);
      });
    },
    [dispatch],
  );

  return {posts, loading, onPressLoad};
};

export default useApiDemoController;
