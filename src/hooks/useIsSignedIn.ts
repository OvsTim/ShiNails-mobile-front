import {useAppSelector} from 'appRedux';

export const useIsSignedIn = () => {
  return !!useAppSelector(state => state.data.isAuthenticated);
};
