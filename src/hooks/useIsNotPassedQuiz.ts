import {useAppSelector} from 'appRedux';
import {isQuizCompletedOnServer} from 'appRedux/UserDataSlice.ts';

/**
 * True when the Quiz stack should be shown (before main app).
 * Skip (session) hides quiz until next cold start.
 * Completion is determined only from GET /quiz/position (`quizPosition`).
 * While position is not loaded yet, returns false — `useIsAwaitingQuizPosition` shows a loading shell.
 */
export const useIsNotPassedQuiz = () => {
  return useAppSelector(state => {
    const d = state.data;
    if (!d.isAuthenticated) {
      return false;
    }

    if (d.quizSkippedByUser === true) {
      return false;
    }

    if (d.isQuizPositionFetched && d.quizPosition != null) {
      return !isQuizCompletedOnServer(d.quizPosition);
    }

    if (d.isQuizPositionFetched) {
      if (d.isPassedQuiz === true) {
        return false;
      }

      return true;
    }

    return false;
  });
};
