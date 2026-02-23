import {RepeatOrder} from 'api/types';

export type ParamsForScreen<T extends keyof RootStackParamList> =
  RootStackParamList[T];

export type RootStackParamList = RootStackScreenParams & {
  AllMasters: {returnAfterMasterSelection?: boolean} | undefined;
  ApiDemo: undefined;
  Auth: undefined;
  Notifications: undefined;
  Book: undefined;
  ConfirmOrder: undefined;
  EndQuiz: undefined;
  Login: undefined;
  Onboarding: undefined;
  Quiz: undefined;
  ResetPassword: undefined;
  SelectLocation: undefined;
  SignUpPager: undefined;
  Start: undefined;
  StartAuth: undefined;
  StartQuiz: undefined;
  TabStack: undefined;
  SelectDateTime: undefined;
  EditVisit: undefined;
  YourAccount: undefined;
};

/**
 * Root stack route params – defined here to avoid circular dependency
 * (Navigator imports screens, screens need RootStackParamList)Ћ.
 * Keep in sync with screens in Navigator.tsx.
 */
export type RootStackScreenParams = {
  AllServices: {categoryId?: number};
  ConfirmContact: {cred: 'phone' | 'email'; value: string; uid: string};
  ResetCode: {type: 'phone' | 'email'; value: string};
  ResetNewPassword: {resetToken: string};
  MasterDetail: {id: number};
  ServiceDetail: {id: number};
  LeaveFeedback: {order: RepeatOrder};
};
