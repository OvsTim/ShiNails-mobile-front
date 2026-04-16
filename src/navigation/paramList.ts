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
        /** Pre-order validation: gift code applied on ConfirmOrder (local state). */
        giftCardCode?: string | null;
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
    internalInvoiceId?: number;
    mode?: 'order' | 'giftCard';
    giftFinishParams?: RootStackParamList['PurchaseGiftCardFinish'];
  };
  CreateTicket: undefined;
  EndQuiz: undefined;
  Login: undefined;
  Onboarding: undefined;
  Quiz: undefined;
  QuizPositionLoading: undefined;
  ResetPassword: undefined;
  AddAddress: AddAddressParams | undefined;
  SelectLocation:
    | {
        selectedAddress?: SelectLocationSelectedAddress;
        forGroupBooking?: boolean;
        groupBookingData?: {
          name: string;
          email: string;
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
  EditVisit: undefined;
  YourAccount: undefined;
  Addresses: {fromSelectLocation?: boolean} | undefined;
  History: undefined;
  PurchaseGiftCard: {preselectedVariant?: 'digital' | 'physical'} | undefined;
  PurchaseGiftCardFinish: {
    variant: 'digital' | 'physical';
    externalInvoiceId?: string;
    giftCardId?: number;
    giftCardCode?: string;
  };
  UserGiftCards: undefined;
  GroupBookingAdditionalServices: {fromConfirmOrder?: boolean} | undefined;
  GroupBookingChooseSpecialist:
    | {
        fromConfirmOrder?: boolean;
        giftCardCode?: string | null;
      }
    | undefined;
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
    /** Master-first flow: show only selected master's services and hide categories. */
    masterFirst?: boolean;
    /** Explicit selected masters for master-first services request. */
    masterIds?: number[];
    /**
     * @deprecated Use `groupBookingEditFromConfirm`. Kept so old navigations still route group edit to GroupBookingChooseSpecialist.
     */
    hideDateRow?: boolean;
    /** Group edit from ConfirmOrder: after validate, go to GroupBookingChooseSpecialist instead of AllMasters. */
    groupBookingEditFromConfirm?: boolean;
    /** Confirm Order → edit services: after validate, pop back to ConfirmOrder (group booking, or non-group with exactly one specialist). */
    returnToConfirmOrderAfterValidate?: boolean;
    selectForGiftCard?: boolean;
  };
  SelectDateTime:
    | {
        forGroupBookingSpecialistId?: number;
        goToSelectLocationOnContinue?: boolean;
        /** Set when returning from Confirm Order to pick time again; gates pre-location validate. */
        requireBookingValidateBeforeLocation?: boolean;
        /** Edit visit flow: run booking/edit/prepare-ticket before SelectLocation. */
        editFlowPrepareTicketOnContinue?: boolean;
        /** Legacy / merged params; slots are inferred when API pairs are empty. */
        syntheticHourlySlotsBeforeMaster?: boolean;
      }
    | undefined;
  ConfirmContact: {cred: 'email'; value: string};
  ResetCode: {type: 'email'; value: string};
  ResetNewPassword: {resetToken: string};
  MasterDetail: {id: number; forGroupBooking?: boolean};
  ServiceDetail: {
    id: number;
    forGroupBooking?: boolean;
    fromMainRecommended?: boolean;
  };
  /** Reviews require a completed booking id (`order.id` or `appointmentId`). */
  LeaveFeedback:
    | {order: RepeatOrder}
    | {appointmentId: number; specialistId: number};
  PurchaseGiftCard: {preselectedVariant?: 'digital' | 'physical'} | undefined;
  PurchaseGiftCardFinish: {
    variant: 'digital' | 'physical';
    externalInvoiceId?: string;
    giftCardId?: number;
    giftCardCode?: string;
  };
  UserGiftCards: undefined;
};

/**
 * Spread into `navigate` / `replace` for AllServices in normal booking flows.
 * React Navigation merges route params; without clearing, `returnToConfirmOrderAfterValidate`
 * from a previous ConfirmOrder “edit services” visit can remain and keeps the date row visible.
 */
export type SelectLocationSelectedAddress = {
  addressId: number;
  addressLine: string;
  lat: number;
  lng: number;
  title: string;
};

/** Pass when returning from Addresses with a chosen address (do not create new). */
export const allServicesClearEditFlowParams: Pick<
  RootStackScreenParams['AllServices'],
  | 'returnToConfirmOrderAfterValidate'
  | 'groupBookingEditFromConfirm'
  | 'hideDateRow'
> = {
  groupBookingEditFromConfirm: false,
  hideDateRow: false,
  returnToConfirmOrderAfterValidate: false,
};
