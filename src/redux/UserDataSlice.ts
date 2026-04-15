import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {
  Address,
  Area,
  AuthRegisterVerifyCodeResponse,
  Category,
  CurrentOrder,
  FullUserResponse,
  GiftCard,
  HistoryOrder,
  MasterFull,
  NotificationType,
  Payment,
  Post,
  QuizPositionData,
  RepeatOrder,
  Service,
  ServiceFull,
  Specialist,
  Ticket,
  User,
} from 'api/types';
import {LatLng} from 'react-native-maps';
import {
  dashboardVisitToCurrentOrder,
  dashboardVisitToRepeatOrder,
} from 'utils/visitContractAdapters';
import {
  authAppleLoginRequest,
  authGoogleLoginRequest,
  authLogoutRequest,
  authMeRequestInitial,
  authPasswordResetRequest,
  authRegisterCompleteRequest,
  authVerifyRequest,
  fetchPostsList,
  getBookingAreaRequest,
  getCategoriesRequest,
  getGiftCardsRequest,
  getMainDashboardRequest,
  getServiceByCategoryIdRequest,
  getServiceDetailRequest,
  getSpecialistsByServiceIdRequest,
  getSpecialistsDetailRequest,
  deleteTicketRequest,
  getTicketsRequest,
  getUserAddressesRequest,
  getUserHistoryRequest,
  getUserNotificationsRequest,
  getUserProfileRequest,
  postBookingConfirmRequest,
  patchUserNotificationSettingsRequest,
  patchUserProfilePersonalRequest,
  quizAnswerRequest,
  quizPositionRequest,
  reset,
} from './thunks';

const isQuizCompletedOnServer = function (
  position: QuizPositionData | null | undefined,
): boolean {
  if (!position) {
    return false;
  }

  return position.stage === 5 || position.success;
};

export type BookingPaymentSelection = {
  providerToken: string | null;
  selectedPaymentLast4: string | null;
  selectedPaymentToken: string | null;
};

const emptyBookingPaymentSelection = function (): BookingPaymentSelection {
  return {
    providerToken: null,
    selectedPaymentLast4: null,
    selectedPaymentToken: null,
  };
};

/** One specialist–datetime slot for create flow (single or group). specialistName is for display on ConfirmOrder. serviceId = which selected service this slot is for (for replace/coverage). */
export type VisitSlot = {
  specialistId: number;
  appointmentDate: string;
  specialistName?: string;
  serviceId?: number;
};

type ServicesPagination = {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
};

/** Slots ordered for API payloads so serviceIds[i], specialistIds[i], appointmentDates[i] refer to the same visit. */
export const getOrderedSlotsForPayload = function (
  slots: VisitSlot[],
): VisitSlot[] {
  return [...slots]
    .filter((s): s is VisitSlot & {serviceId: number} => s.serviceId != null)
    .sort((a, b) => a.serviceId - b.serviceId);
};

/** Same rules as GET /api/v1/quiz/position — used by useIsNotPassedQuiz. */
export {isQuizCompletedOnServer};

interface dataState {
  isEdit?: boolean;
  editSelectedSpecialist?: Specialist;
  editServices?: Service[];
  editAppointmentDate?: string;
  editOriginalTotalPrice?: number;
  isAuthenticated?: boolean;
  isPassedOnboarding?: boolean;
  isPassedQuiz?: boolean;
  /** User tapped Skip — persist; do not force quiz again when server still reports incomplete stages. */
  quizSkippedByUser?: boolean;
  /** Only true after authMeRequestInitial has settled (fulfilled or rejected). Used to avoid showing Main from stale persisted isPassedQuiz before we know from server. */
  isInitialProfileFetched?: boolean;
  /** True after GET /api/v1/quiz/position has settled (fulfilled or rejected). */
  isQuizPositionFetched?: boolean;
  posts: Post[];
  hiddenHints?: number[];
  fcmToken?: string;
  user?: User;
  quizAnswers?: Record<number, number[]>;
  quizPage?: number;
  quizPosition?: QuizPositionData | null;
  categories?: Category[];
  specialists?: Specialist[];
  recommendedServices?: Service[];
  currentOrder?: CurrentOrder | null;
  repeatOrder?: RepeatOrder | null;
  specialistsByServiceMap?: Record<number, Specialist[]>;
  serviceByCategoryMap?: Record<number, Service[]>;
  servicesHasNextByCategory?: Record<number, boolean>;
  servicesPaginationByCategory?: Record<number, ServicesPagination | undefined>;
  /** GET /api/v1/services in flight per category id */
  categoryServicesLoading?: Record<number, boolean>;
  /** GET /api/v1/services pagination in flight per category id */
  categoryServicesLoadingMore?: Record<number, boolean>;
  /** GET /api/v1/services without categoryId (full list) */
  fullServicesLoading?: boolean;
  fullServices?: Service[];
  selectedSpecialist?: Specialist;
  selectedServices?: Service[];
  appointmentDate?: string;
  /** True after Reserve tab → GroupBookingAdditionalServices; gates ConfirmOrder → additional services. Cleared in resetBookingSelectionState. */
  bookingEnteredViaReserveTab?: boolean;
  /** Create flow: specialist–date pairs for confirm. Edit flow does not use this. */
  selectedVisitSlots?: VisitSlot[];
  /** Booking checkout: survives ConfirmOrder unmount (stack detach). Cleared with resetBookingSelectionState or clearBookingPaymentSelection. */
  bookingPaymentSelection?: BookingPaymentSelection;
  /** Source booking id for repeat flow. */
  repeatSourceBookingId?: number | null;
  /** Gift card checkout payment only. Cleared with clearPurchaseGiftCardDraft / clearGiftCardPaymentSelection. */
  giftCardPaymentSelection?: BookingPaymentSelection;
  point?: LatLng;
  textAddress?: string;
  specialistFullMap?: Record<number, MasterFull>;
  serviceFullMap?: Record<number, ServiceFull>;
  addresses?: Address[];
  payments?: Payment[];
  orderHistory?: HistoryOrder[];
  /** Set when user selects a service from AllServices in selectForGiftCard mode; consumed by PurchaseGiftCard then cleared. */
  selectedServiceForGiftCard?: Service | null;
  /** Gift card purchase draft (kept only for current app session). */
  purchaseGiftCardDraft?: {
    amount: string;
    cardVariant: 'physical' | 'digital';
    contactPhone: string;
    giftType: 'byService' | 'byAmount';
    recipientEmail: string;
    selectedService: Service | null;
  } | null;
  giftCards?: GiftCard[];
  tickets?: Ticket[];
  notifications?: NotificationType[];
  areas?: Area[];
}

const mergeUserFromFullProfile = function (
  full: FullUserResponse['user'],
  existing?: User,
): User {
  const id = full.id ?? existing?.id ?? 0;
  return {
    id,
    authProvider: full.authProvider,
    email: full.email ?? null,
    firebase_uid: existing?.firebase_uid,
    language: existing?.language ?? null,
    name: full.name ?? null,
    notifyOrders: full.notifyOrders,
    notifyPromos: full.notifyPromos,
    notifyReminders: full.notifyReminders,
    phoneNumber: full.phoneNumber ?? null,
  };
};

const applyFullUserProfileState = function (
  state: dataState,
  payload: FullUserResponse,
) {
  const u = payload.user;
  state.user = mergeUserFromFullProfile(u, state.user);
  state.addresses = u.addresses ?? [];
  state.payments = u.paymentMethods ?? [];
};

const mergeUniqueServicesById = function (
  prev: Service[],
  next: Service[],
): Service[] {
  const map = new Map<number, Service>();
  for (const service of prev) {
    map.set(service.id, service);
  }

  for (const service of next) {
    map.set(service.id, service);
  }

  return Array.from(map.values());
};

const initialState = {
  editAppointmentDate: undefined,
  editOriginalTotalPrice: undefined,
  editSelectedSpecialist: undefined,
  editServices: undefined,
  isAuthenticated: false,
  isEdit: false,
  isInitialProfileFetched: false,
  isPassedOnboarding: false,
  isPassedQuiz: false,
  isQuizPositionFetched: false,
  posts: [],
  quizPosition: null,
  quizSkippedByUser: false,
} as dataState;

const initialStateLogout = {
  editAppointmentDate: undefined,
  editOriginalTotalPrice: undefined,
  editSelectedSpecialist: undefined,
  editServices: undefined,
  isAuthenticated: false,
  isEdit: false,
  isInitialProfileFetched: false,
  isPassedOnboarding: true,
  isPassedQuiz: false,
  isQuizPositionFetched: false,
  posts: [],
  quizPosition: null,
  quizSkippedByUser: false,
} as dataState;

const dataSlice = createSlice({
  initialState,
  extraReducers: builder => {
    // builder.addCase(signIn.fulfilled, state => {
    //   state.isAuthenticated = true;
    // });
    builder.addCase(authRegisterCompleteRequest.fulfilled, (state, action) => {
      syncUserState(state, action);
    });
    builder.addCase(authPasswordResetRequest.fulfilled, (state, action) => {
      syncUserState(state, action);
    });
    builder.addCase(authVerifyRequest.fulfilled, (state, action) => {
      syncUserState(state, action);
    });
    builder.addCase(authGoogleLoginRequest.fulfilled, (state, action) => {
      syncUserState(state, action);
    });
    builder.addCase(authAppleLoginRequest.fulfilled, (state, action) => {
      syncUserState(state, action);
    });

    builder.addCase(authLogoutRequest.fulfilled, () => initialStateLogout);
    builder.addCase(authMeRequestInitial.fulfilled, (state, action) => {
      state.isInitialProfileFetched = true;
      applyFullUserProfileState(state, action.payload);
    });
    builder.addCase(authMeRequestInitial.rejected, state => {
      state.isInitialProfileFetched = true;
    });
    builder.addCase(fetchPostsList.fulfilled, (state, action) => {
      state.posts = action.payload;
    });
    builder.addCase(getCategoriesRequest.fulfilled, (state, action) => {
      state.categories = action.payload.categories;
    });

    builder.addCase(getServiceByCategoryIdRequest.pending, (state, action) => {
      const id = action.meta.arg.id;
      const mode = action.meta.arg.mode ?? 'replace';
      if (id != null) {
        if (mode === 'append') {
          if (!state.categoryServicesLoadingMore) {
            state.categoryServicesLoadingMore = {};
          }

          state.categoryServicesLoadingMore[id] = true;
        } else {
          if (!state.categoryServicesLoading) {
            state.categoryServicesLoading = {};
          }

          state.categoryServicesLoading[id] = true;
        }
      } else {
        state.fullServicesLoading = true;
      }
    });
    builder.addCase(
      getServiceByCategoryIdRequest.fulfilled,
      (state, action) => {
        const id = action.meta.arg.id;
        const mode = action.meta.arg.mode ?? 'replace';
        if (id != null) {
          if (!state.categoryServicesLoading) {
            state.categoryServicesLoading = {};
          }

          state.categoryServicesLoading[id] = false;
          if (!state.categoryServicesLoadingMore) {
            state.categoryServicesLoadingMore = {};
          }

          state.categoryServicesLoadingMore[id] = false;
          if (!state.serviceByCategoryMap) {
            state.serviceByCategoryMap = {};
          }

          if (!state.servicesPaginationByCategory) {
            state.servicesPaginationByCategory = {};
          }

          if (!state.servicesHasNextByCategory) {
            state.servicesHasNextByCategory = {};
          }

          const previous = state.serviceByCategoryMap[id] ?? [];
          state.serviceByCategoryMap[id] =
            mode === 'append'
              ? mergeUniqueServicesById(previous, action.payload.services)
              : action.payload.services;

          state.servicesPaginationByCategory[id] = action.payload.pagination;
          state.servicesHasNextByCategory[id] =
            (action.payload.pagination?.page ?? 1) <
            (action.payload.pagination?.totalPages ?? 1);
        } else {
          state.fullServicesLoading = false;
          state.fullServices = action.payload.services;
        }
      },
    );
    builder.addCase(getServiceByCategoryIdRequest.rejected, (state, action) => {
      const id = action.meta.arg.id;
      const mode = action.meta.arg.mode ?? 'replace';
      if (id != null) {
        if (!state.categoryServicesLoading) {
          state.categoryServicesLoading = {};
        }

        if (!state.categoryServicesLoadingMore) {
          state.categoryServicesLoadingMore = {};
        }

        if (mode === 'append') {
          state.categoryServicesLoadingMore[id] = false;
        } else {
          state.categoryServicesLoading[id] = false;
        }

        if (!state.serviceByCategoryMap) {
          state.serviceByCategoryMap = {};
        }

        if (state.serviceByCategoryMap[id] === undefined) {
          state.serviceByCategoryMap[id] = [];
        }
      } else {
        state.fullServicesLoading = false;
        if (state.fullServices === undefined) {
          state.fullServices = [];
        }
      }
    });
    builder.addCase(
      getSpecialistsByServiceIdRequest.fulfilled,
      (state, action) => {
        if (!state.specialistsByServiceMap) {
          state.specialistsByServiceMap = {};
        }

        state.specialistsByServiceMap[action.meta.arg] =
          action.payload.specialists;
      },
    );
    builder.addCase(getSpecialistsDetailRequest.fulfilled, (state, action) => {
      if (!state.specialistFullMap) {
        state.specialistFullMap = {};
      }

      state.specialistFullMap[action.meta.arg] = action.payload.data;
    });
    builder.addCase(quizPositionRequest.fulfilled, (state, action) => {
      state.isQuizPositionFetched = true;
      state.quizPosition = action.payload;
      if (isQuizCompletedOnServer(action.payload)) {
        state.isPassedQuiz = true;
        state.quizSkippedByUser = false;
      } else {
        state.isPassedQuiz = false;
        state.quizSkippedByUser = false;
      }
    });
    builder.addCase(quizPositionRequest.rejected, state => {
      state.isQuizPositionFetched = true;
      state.quizPosition = null;
      state.isPassedQuiz = false;
    });
    builder.addCase(quizAnswerRequest.fulfilled, (state, action) => {
      state.quizPosition = action.payload;
    });

    builder.addCase(postBookingConfirmRequest.fulfilled, (state, action) => {
      const payload = action.payload as
        | {redirectUrl?: string; confirmationUrl?: string}
        | undefined;
      const hasPaymentUrl =
        (payload?.redirectUrl != null && payload.redirectUrl !== '') ||
        (payload?.confirmationUrl != null && payload.confirmationUrl !== '');
      if (hasPaymentUrl) return;
      state.appointmentDate = undefined;
      state.selectedServices = [];
      state.selectedSpecialist = undefined;
      state.selectedVisitSlots = undefined;
    });
    builder.addCase(getMainDashboardRequest.fulfilled, (state, action) => {
      state.categories = action.payload.data.categories.map(category => ({
        id: category.id,
        imageUrl: category.icon ?? '',
        name: category.name,
      }));
      state.specialists = action.payload.data.topMasters.map(master => ({
        categoryId: [],
        description: '',
        gallery: [],
        id: master.id,
        name: master.name,
        photoUrl: master.photo ?? '',
        qualifiedServiceIds: [],
        rating: String(master.rating),
        title: master.title,
      }));
      state.recommendedServices = action.payload.data.recommendations.map(
        service => ({
          categoryId: undefined,
          description: '',
          duration: service.duration,
          id: service.id,
          imageUrl: service.images[0] ?? null,
          images: service.images,
          isGroup: false,
          name: service.name,
          price: String(service.price),
          rating:
            service.rating === undefined || service.rating === null
              ? undefined
              : String(service.rating),
        }),
      );
      const {futureVisit, lastVisit} = action.payload.data;
      const canShowFutureVisitCard =
        futureVisit != null &&
        futureVisit.status !== 'cancelled' &&
        futureVisit.status !== 'canceled' &&
        futureVisit.status !== 'completed' &&
        futureVisit.status !== 'failed' &&
        futureVisit.status !== 'no_show';
      state.currentOrder = futureVisit
        ? canShowFutureVisitCard
          ? dashboardVisitToCurrentOrder(futureVisit)
          : undefined
        : undefined;
      state.repeatOrder = lastVisit
        ? dashboardVisitToRepeatOrder(lastVisit)
        : undefined;
      if (state.user && action.payload.data.userInfo.name != null) {
        state.user.name = action.payload.data.userInfo.name;
      }
    });
    builder.addCase(getServiceDetailRequest.fulfilled, (state, action) => {
      if (!state.serviceFullMap) {
        state.serviceFullMap = {};
      }

      state.serviceFullMap[action.meta.arg] = action.payload.data;
    });
    builder.addCase(getUserProfileRequest.fulfilled, (state, action) => {
      applyFullUserProfileState(state, action.payload);
    });
    builder.addCase(getUserAddressesRequest.fulfilled, (state, action) => {
      state.addresses = action.payload;
    });
    builder.addCase(getUserHistoryRequest.fulfilled, (state, action) => {
      if (!state.orderHistory) state.orderHistory = [];
      state.orderHistory = action.payload.history;
    });
    builder.addCase(getUserNotificationsRequest.fulfilled, (state, action) => {
      if (!state.notifications) state.notifications = [];
      state.notifications = action.payload.notifications;
    });
    builder.addCase(
      patchUserProfilePersonalRequest.fulfilled,
      (state, action) => {
        if (!state.user) return;
        state.user.name = action.payload.data.name ?? state.user.name;
        state.user.email = action.payload.data.email ?? state.user.email;
        state.user.phoneNumber =
          action.payload.data.phone ?? state.user.phoneNumber;
      },
    );
    builder.addCase(
      patchUserNotificationSettingsRequest.fulfilled,
      (state, action) => {
        if (!state.user) return;
        state.user.notifyOrders = action.payload.data.orders;
        state.user.notifyPromos = action.payload.data.promos;
        state.user.notifyReminders = action.payload.data.reminders;
      },
    );
    builder.addCase(getGiftCardsRequest.fulfilled, (state, action) => {
      if (!state.giftCards) state.giftCards = [];
      state.giftCards = action.payload.cards;
    });
    builder.addCase(getTicketsRequest.fulfilled, (state, action) => {
      if (!state.tickets) state.tickets = [];
      state.tickets = action.payload.tickets;
    });
    builder.addCase(deleteTicketRequest.fulfilled, (state, action) => {
      if (!state.tickets) return;
      const id = action.payload;
      state.tickets = state.tickets.map(ticket =>
        ticket.id === id ? {...ticket, status: 'completed' as const} : ticket,
      );
    });
    builder.addCase(getBookingAreaRequest.fulfilled, (state, action) => {
      if (!state.areas) state.areas = [];
      state.areas = action.payload.areas;
    });
    builder.addCase(reset.fulfilled, () => initialStateLogout);
  },
  name: 'data',
  reducers: {
    addEditService(state, action: PayloadAction<Service>) {
      if (!state.editServices) state.editServices = [];
      state.editServices.push(action.payload);
    },
    addService(state, action: PayloadAction<Service>) {
      if (!state.selectedServices) state.selectedServices = [];
      state.selectedServices.push(action.payload);
    },
    clearBookingPaymentSelection(state) {
      state.bookingPaymentSelection = undefined;
    },
    clearGiftCardPaymentSelection(state) {
      state.giftCardPaymentSelection = undefined;
    },
    clearPurchaseGiftCardDraft(state) {
      state.purchaseGiftCardDraft = null;
      state.giftCardPaymentSelection = undefined;
    },
    /** Browse the app without backend account (no profile id). No Firebase / tokens. */
    enterAppWithoutProfile(state) {
      state.isAuthenticated = true;
      state.isPassedQuiz = true;
      state.isInitialProfileFetched = true;
      state.isQuizPositionFetched = true;
      state.quizPosition = null;
      state.quizSkippedByUser = false;
      state.user = undefined;
    },
    markQuizSkipped(state) {
      state.quizSkippedByUser = true;
      state.isPassedQuiz = true;
    },
    removeEditService(state, action: PayloadAction<number>) {
      if (!state.editServices) return;
      state.editServices = state.editServices.filter(
        it => it.id !== action.payload,
      );
    },
    removeService(state, action: PayloadAction<number>) {
      if (!state.selectedServices) return;
      state.selectedServices = state.selectedServices.filter(
        it => it.id !== action.payload,
      );
    },
    resetBookingSelectionState(state) {
      state.selectedVisitSlots = undefined;
      state.selectedSpecialist = undefined;
      state.appointmentDate = undefined;
      state.selectedServices = [];
      state.bookingPaymentSelection = undefined;
      state.bookingEnteredViaReserveTab = false;
      state.repeatSourceBookingId = null;
    },
    resetEditState(state) {
      state.isEdit = false;
      state.editSelectedSpecialist = undefined;
      state.editServices = undefined;
      state.editAppointmentDate = undefined;
      state.editOriginalTotalPrice = undefined;
      state.appointmentDate = undefined;
      state.currentOrder = undefined;
    },
    setAppointmentDate(state, action: PayloadAction<string | undefined>) {
      state.appointmentDate = action.payload;
    },
    setBookingEnteredViaReserveTab(state, action: PayloadAction<boolean>) {
      state.bookingEnteredViaReserveTab = action.payload;
    },
    setBookingPaymentSelection(
      state,
      action: PayloadAction<Partial<BookingPaymentSelection>>,
    ) {
      const prev =
        state.bookingPaymentSelection ?? emptyBookingPaymentSelection();
      state.bookingPaymentSelection = {...prev, ...action.payload};
    },
    setCurrentOrder(
      state,
      action: PayloadAction<CurrentOrder | null | undefined>,
    ) {
      state.currentOrder = action.payload ?? undefined;
    },
    setEditAppointmentDate(state, action: PayloadAction<string | undefined>) {
      state.editAppointmentDate = action.payload;
    },
    setEditOriginalTotalPrice(
      state,
      action: PayloadAction<number | undefined>,
    ) {
      state.editOriginalTotalPrice = action.payload;
    },
    setEditSelectedSpecialist(
      state,
      action: PayloadAction<Specialist | undefined>,
    ) {
      state.editSelectedSpecialist = action.payload;
    },
    setEditServices(state, action: PayloadAction<Service[] | undefined>) {
      state.editServices = action.payload;
    },
    setFcmToken(state, action: PayloadAction<string>) {
      state.fcmToken = action.payload;
    },
    setGiftCardPaymentSelection(
      state,
      action: PayloadAction<Partial<BookingPaymentSelection>>,
    ) {
      const prev =
        state.giftCardPaymentSelection ?? emptyBookingPaymentSelection();
      state.giftCardPaymentSelection = {...prev, ...action.payload};
    },
    setHiddenHints(state, action: PayloadAction<number>) {
      if (!state.hiddenHints) {
        state.hiddenHints = [action.payload];
      } else state.hiddenHints.push(action.payload);
    },
    setIsEdit(state, action: PayloadAction<boolean>) {
      state.isEdit = action.payload;
    },
    setLocation(
      state,
      action: PayloadAction<{point: LatLng; address: string}>,
    ) {
      state.point = action.payload.point;
      state.textAddress = action.payload.address;
    },
    setPassedOnboarding(state, action: PayloadAction<boolean>) {
      state.isPassedOnboarding = action.payload;
    },
    setPassedQuiz(state, action: PayloadAction<boolean>) {
      state.isPassedQuiz = action.payload;
    },

    setPurchaseGiftCardDraft(
      state,
      action: PayloadAction<dataState['purchaseGiftCardDraft']>,
    ) {
      state.purchaseGiftCardDraft = action.payload ?? null;
    },
    setQuizAnswer(
      state,
      action: PayloadAction<{selectedOptionIds: number[]; stage: number}>,
    ) {
      if (!state.quizAnswers) {
        state.quizAnswers = {};
      }

      state.quizAnswers[action.payload.stage] =
        action.payload.selectedOptionIds;
    },

    setQuizPage(state, action: PayloadAction<number>) {
      state.quizPage = action.payload;
    },

    setRepeatSourceBookingId(
      state,
      action: PayloadAction<number | null | undefined>,
    ) {
      state.repeatSourceBookingId = action.payload ?? null;
    },

    setSelectedServiceForGiftCard(
      state,
      action: PayloadAction<Service | null | undefined>,
    ) {
      state.selectedServiceForGiftCard = action.payload ?? null;
    },

    setSelectedSpecialist(
      state,
      action: PayloadAction<Specialist | undefined>,
    ) {
      state.selectedSpecialist = action.payload;
    },

    setSelectedVisitSlots(
      state,
      action: PayloadAction<VisitSlot[] | undefined>,
    ) {
      state.selectedVisitSlots = action.payload;
    },

    setServices(state, action: PayloadAction<Service[]>) {
      state.selectedServices = action.payload;
    },
  },
});

const syncUserState = (
  state: dataState,
  action: PayloadAction<AuthRegisterVerifyCodeResponse>,
) => {
  state.user = action.payload.user;
  state.isAuthenticated = true;
  state.isInitialProfileFetched = true;
  state.isPassedQuiz = false;
  state.isQuizPositionFetched = false;
  state.quizPosition = null;
  state.quizSkippedByUser = false;
};

export const {
  addEditService,
  addService,
  clearBookingPaymentSelection,
  clearGiftCardPaymentSelection,
  clearPurchaseGiftCardDraft,
  enterAppWithoutProfile,
  markQuizSkipped,
  removeEditService,
  removeService,
  resetBookingSelectionState,
  resetEditState,
  setAppointmentDate,
  setBookingEnteredViaReserveTab,
  setBookingPaymentSelection,
  setCurrentOrder,
  setEditAppointmentDate,
  setEditOriginalTotalPrice,
  setEditSelectedSpecialist,
  setEditServices,
  setFcmToken,
  setHiddenHints,
  setIsEdit,
  setLocation,
  setGiftCardPaymentSelection,
  setPassedOnboarding,
  setPassedQuiz,
  setPurchaseGiftCardDraft,
  setQuizAnswer,
  setQuizPage,
  setRepeatSourceBookingId,
  setSelectedServiceForGiftCard,
  setSelectedSpecialist,
  setSelectedVisitSlots,
  setServices,
} = dataSlice.actions;
export default dataSlice.reducer;
