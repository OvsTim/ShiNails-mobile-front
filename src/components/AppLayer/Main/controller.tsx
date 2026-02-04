import {useCallback} from 'react';
import {RouteProp, useNavigation, useRoute} from '@react-navigation/native';
import {StackNavigationProp} from '@react-navigation/stack';
import {unwrapResult} from '@reduxjs/toolkit';
import {useAppDispatch} from 'appRedux';
import {logout} from 'appRedux/thunks';
import {RootStackParamList, TabStackParamList} from 'navigation/Navigator.tsx';

type Props = {
  navigation: StackNavigationProp<RootStackParamList>;
  route: RouteProp<TabStackParamList, 'Main'>;
};

const useMainController = () => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation<Props['navigation']>();
  const route = useRoute<Props['route']>();

  const onPressApiDemo = useCallback(
    () => navigation.navigate('ApiDemo'),
    [navigation],
  );
  const onLogoutPress = useCallback(
    () => dispatch(logout()).then(unwrapResult),
    [dispatch],
  );

  return {
    onLogoutPress,
    onPressApiDemo,
  };
};

export type {Props};
export default useMainController;
