import {useAppSelector} from 'appRedux';

export const useIsNotSignedIn = () => {
  return !useAppSelector(state => state.data.isAuthenticated);
};
