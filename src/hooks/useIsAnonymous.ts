import {useAppSelector} from 'appRedux';

/**
 * True when the user is in the app without a server profile (no user id).
 * Replaces legacy `authProvider === 'anonymous'` checks.
 */
export const useIsAnonymous = () =>
  useAppSelector(
    state => Boolean(state.data.isAuthenticated) && state.data.user?.id == null,
  );
