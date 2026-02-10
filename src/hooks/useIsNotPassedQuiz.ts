import {useAppSelector} from 'appRedux';

/**
 * True when user should see the quiz layer.
 * For authenticated users we don't trust persisted isPassedQuiz until we've
 * fetched profile (authMeRequestInitial), so we show quiz until isInitialProfileFetched.
 */
export const useIsNotPassedQuiz = () => {
  const isAuthenticated = useAppSelector(s => s.data.isAuthenticated);
  const isInitialProfileFetched = useAppSelector(
    s => s.data.isInitialProfileFetched,
  );
  const isPassedQuiz = useAppSelector(s => s.data.isPassedQuiz);

  if (isAuthenticated && !isInitialProfileFetched) {
    return true;
  }

  return !isPassedQuiz;
};
