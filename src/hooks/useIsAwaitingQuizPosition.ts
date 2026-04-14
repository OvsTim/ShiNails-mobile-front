import {useAppSelector} from 'appRedux';

/**
 * True while session is known but GET /quiz/position has not settled.
 * Shows a neutral loading stack — not Quiz (unknown incomplete) and not Tabs.
 */
export const useIsAwaitingQuizPosition = () => {
  return useAppSelector(state => {
    const d = state.data;
    if (!d.isAuthenticated) {
      return false;
    }

    if (d.quizSkippedByUser === true) {
      return false;
    }

    return !d.isQuizPositionFetched;
  });
};
