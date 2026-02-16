import {useAppSelector} from 'appRedux';

export const useIsAnonymous = () => {
  return useAppSelector(state => state.data.user?.authProvider === 'anonymous');
};
