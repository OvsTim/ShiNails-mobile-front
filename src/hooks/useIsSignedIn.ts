import {useAppSelector} from 'appRedux';

/** Tabs / LoggedIn stack — only after GET /quiz/position settled (or user skipped quiz UI). */
export const useIsSignedIn = () => {
  return useAppSelector(state => {
    const d = state.data;
    if (!d.isAuthenticated) {
      return false;
    }

    if (!d.isQuizPositionFetched && !d.quizSkippedByUser) {
      return false;
    }

    return true;
  });
};
