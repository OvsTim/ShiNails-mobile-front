import {useAppSelector} from 'appRedux';

export const useIsNotPassOnboarding = () => {
  return !useAppSelector(state => state.data.isPassedOnboarding);
};
