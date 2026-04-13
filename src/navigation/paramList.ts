import {RepeatOrder} from 'api/types';

/** Pass when editing an existing address (Change address from Addresses). */
export type AddAddressParams = {
  addressId: number;
  addressLine: string;
  lat: number;
  lng: number;
  title: string;
};

export type ParamsForScreen<T extends keyof RootStackParamList> =
  RootStackParamList[T];

export type RootStackParamList = RootStackScreenParams & {
  AllMasters:
    | {
        returnAfterMasterSelection?: boolean;
        fromAllServices?: boolean;
        fromConfirmOrder?: boolean;
      }
    | undefined;
  ApiDemo: undefined;
  Auth: undefined;
  Notifications: undefined;
  NotificationList: undefined;
  PaymentMethods: {highlightPaymentMethodId?: number} | undefined;
  AddPaymentMethod:
    | {
        fromConfirmOrder?: boolean;
        fromPaymentMethods?: boolean;
        fromPurchaseGiftCard?: boolean;
      }
    | undefined;
  Book: undefined;
  ConfirmOrder: undefined;
  PaymentConfirmationWebView: {
    url: string;
    mode?: 'order' | 'giftCard';
    giftFinishParams?: RootStackParamList['PurchaseGiftCardFinish'];
  };
  CreateTicket: undefined;
  EndQuiz: undefined;
  Login: undefined;
  Onboarding: undefined;
  Quiz: undefined;
  ResetPassword: undefined;
  AddAddress: AddAddressParams | undefined;
  SelectLocation:
    | {
        selectedAddress?: SelectLocationSelectedAddress;
        forGroupBooking?: boolean;
        groupBookingData?: {
          name: string;
          phoneNumber: string;
          numberOfPeople: number;
          comment: string;
        };
      }
    | undefined;
  SignUpPager: undefined;
  Start: undefined;
  StartAuth: undefined;
  StartQuiz: undefined;
  TabStack: {screen?: string} | undefined;
  SelectDateTime: {forGroupBookingSpecialistId?: number} | undefined;
  EditVisit: undefined;
  YourAccount: undefined;
  Addresses: {fromSelectLocation?: boolean} | undefined;
  History: undefined;
  PurchaseGiftCard: {preselectedVariant?: 'digital' | 'physical'} | undefined;
  PurchaseGiftCardFinish: {
    variant: 'digital' | 'physical';
    giftCardId?: number;
    giftCardCode?: string;
  };
  UserGiftCards: undefined;
  GroupBookingAdditionalServices: {fromConfirmOrder?: boolean} | undefined;
  GroupBookingChooseSpecialist: undefined;
};

/**
 * Root stack route params – defined here to avoid circular dependency
 * (Navigator imports screens, screens need RootStackParamList)Ћ.
 * Keep in sync with screens in Navigator.tsx.
 */
export type RootStackScreenParams = {
  AddAddress: AddAddressParams | undefined;
  AllServices: {
    categoryId?: number;
    hideDateRow?: boolean;
    /** Confirm Order → edit services: after validate, pop back to ConfirmOrder (group booking, or non-group with exactly one specialist). */
    returnToConfirmOrderAfterValidate?: boolean;
    selectForGiftCard?: boolean;
  };
  ConfirmContact: {cred: 'phone' | 'email'; value: string; uid: string};
  ResetCode: {type: 'phone' | 'email'; value: string};
  ResetNewPassword: {resetToken: string};
  MasterDetail: {id: number; forGroupBooking?: boolean};
  ServiceDetail: {
    id: number;
    forGroupBooking?: boolean;
    fromMainRecommended?: boolean;
  };
  LeaveFeedback:
    | {order: RepeatOrder}
    | {specialistId: number; appointmentId?: number}
    | {serviceId: number; appointmentId?: number; specialistId?: number};
  PurchaseGiftCard: {preselectedVariant?: 'digital' | 'physical'} | undefined;
  PurchaseGiftCardFinish: {
    variant: 'digital' | 'physical';
    giftCardId?: number;
    giftCardCode?: string;
  };
  UserGiftCards: undefined;
};

/** Pass when returning from Addresses with a chosen address (do not create new). */
export type SelectLocationSelectedAddress = {
  addressId: number;
  addressLine: string;
  lat: number;
  lng: number;
  title: string;
};
