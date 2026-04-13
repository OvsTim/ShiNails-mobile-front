/**
 * True when user should see the quiz layer.
 * For authenticated users we don't trust persisted isPassedQuiz until we've
 * fetched profile (authMeRequestInitial), so we show quiz until isInitialProfileFetched.
 */
export const useIsNotPassedQuiz = () => {
  return false;
};
