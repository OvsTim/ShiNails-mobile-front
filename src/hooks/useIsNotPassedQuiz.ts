import {useAppSelector} from 'appRedux';

export const useIsNotPassedQuiz = () => {
  return !useAppSelector(state => state.data.isPassedQuiz);
};
