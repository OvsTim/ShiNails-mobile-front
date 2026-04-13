import {useAppDispatch} from 'appRedux';
import {enterAppWithoutProfile} from 'appRedux/UserDataSlice';

/** Skip auth: open the app locally without Firebase or backend tokens. */
export const useGuestEntry = () => {
  const dispatch = useAppDispatch();

  const signInAsGuest = () => {
    dispatch(enterAppWithoutProfile());
  };

  return {
    signInAsGuest,
    error: '',
    loading: false,
  };
};
