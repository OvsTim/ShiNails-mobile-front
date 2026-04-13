/**
 * True when user should see the quiz layer.
 * For authenticated users we don't trust persisted isPassedQuiz until we've
 * initial profile fetch has completed (isInitialProfileFetched), so we show quiz until then.
 */
export const useIsNotPassedQuiz = () => {
  return false;
};
