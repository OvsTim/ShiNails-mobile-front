import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {
  Address,
  AuthRegisterVerifyCodeResponse,
  Category,
  CurrentOrder,
  GiftCard,
  HistoryOrder,
  MasterFull,
  Payment,
  Post,
  QuizAnswerRequest,
  QuizQuestion,
  RepeatOrder,
  Service,
  ServiceFull,
  Specialist,
  Ticket,
  User,
} from 'api/types';
import {LatLng} from 'react-native-maps';
import {
  authAnonymousLoginRequest,
  authAppleLoginRequest,
  authGoogleLoginRequest,
  authLogoutRequest,
  authMePatchRequest,
  authMeRequest,
  authMeRequestInitial,
  authRegisterCompleteRequest,
  authVerifyRequest,
  fetchPostsList,
  getCategoriesRequest,
  getGiftCardsRequest,
  getMainDashboardRequest,
  getServiceByCategoryIdRequest,
  getServiceDetailRequest,
  getSpecialistsByServiceIdRequest,
  getSpecialistsDetailRequest,
  getTicketsRequest,
  getUserHistoryRequest,
  getUserProfileRequest,
  postBookingConfirmRequest,
  quizAnswerRequest,
  quizQuestionsRequest,
  reset,
} from './thunks';

interface dataState {
  isEdit?: boolean;
  editSelectedSpecialist?: Specialist;
  editServices?: Service[];
  editAppointmentDate?: string;
  isAuthenticated?: boolean;
  isPassedOnboarding?: boolean;
  isPassedQuiz?: boolean;
  /** Only true after authMeRequestInitial has settled (fulfilled or rejected). Used to avoid showing Main from stale persisted isPassedQuiz before we know from server. */
  isInitialProfileFetched?: boolean;
  posts: Post[];
  hiddenHints?: number[];
  fcmToken?: string;
  user?: User;
  quizQuestions?: QuizQuestion[];
  quizAnswers?: Record<number, string[]>;
  quizPage?: number;
  categories?: Category[];
  specialists?: Specialist[];
  recommendedServices?: Service[];
  currentOrder?: CurrentOrder | null;
  repeatOrder?: RepeatOrder | null;
  specialistsByServiceMap?: Record<number, Specialist[]>;
  serviceByCategoryMap?: Record<number, Service[]>;
  fullServices?: Service[];
  selectedSpecialist?: Specialist;
  selectedServices?: Service[];
  appointmentDate?: string;
  point?: LatLng;
  textAddress?: string;
  specialistFullMap?: Record<number, MasterFull>;
  serviceFullMap?: Record<number, ServiceFull>;
  addresses?: Address[];
  payments?: Payment[];
  orderHistory?: HistoryOrder[];
  /** Set when user selects a service from AllServices in selectForGiftCard mode; consumed by PurchaseGiftCard then cleared. */
  selectedServiceForGiftCard?: Service | null;
  giftCards?: GiftCard[];
  tickets?: Ticket[];
  /** Group booking flow: selected services (separate from main visit selectedServices). */
  groupBookingSelectedServices?: Service[];
  /** Group booking flow: selected specialists (multiple). */
  groupBookingSelectedSpecialists?: Specialist[];
  /** Group booking flow: selected time slot per specialist (specialistId -> "HH:mm"). */
  groupBookingSpecialistSlots?: Record<number, string>;
}

const initialState = {
  editAppointmentDate: undefined,
  editSelectedSpecialist: undefined,
  editServices: undefined,
  isAuthenticated: false,
  isEdit: false,
  isInitialProfileFetched: false,
  isPassedOnboarding: false,
  isPassedQuiz: false,
  posts: [],
} as dataState;

const initialStateLogout = {
  editAppointmentDate: undefined,
  editSelectedSpecialist: undefined,
  editServices: undefined,
  isAuthenticated: false,
  isEdit: false,
  isInitialProfileFetched: false,
  isPassedOnboarding: true,
  isPassedQuiz: false,
  posts: [],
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
    builder.addCase(authVerifyRequest.fulfilled, (state, action) => {
      syncUserState(state, action);
    });
    builder.addCase(authGoogleLoginRequest.fulfilled, (state, action) => {
      syncUserState(state, action);
    });
    builder.addCase(authAnonymousLoginRequest.fulfilled, (state, action) => {
      syncUserState(state, action);
    });
    builder.addCase(authAppleLoginRequest.fulfilled, (state, action) => {
      syncUserState(state, action);
    });

    builder.addCase(authLogoutRequest.fulfilled, () => initialStateLogout);
    builder.addCase(authMeRequest.fulfilled, (state, action) => {
      state.user = action.payload.user;
    });

    builder.addCase(authMePatchRequest.fulfilled, (state, action) => {
      if (!state.user) return;
      state.user.name = action.payload.user.name;
      state.user.phoneNumber = action.payload.user.phoneNumber;
      state.user.email = action.payload.user.email;
      state.user.notifyOrders = action.payload.user.notifyOrders;
      state.user.notifyReminders = action.payload.user.notifyReminders;
      state.user.notifyPromos = action.payload.user.notifyPromos;
    });
    builder.addCase(authMeRequestInitial.fulfilled, (state, action) => {
      state.isInitialProfileFetched = true;
      state.isPassedQuiz =
        action.payload.user.authProvider === 'anonymous'
          ? true
          : action.payload.user.quizFinished || false;
      state.user = action.payload.user;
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

    builder.addCase(
      getServiceByCategoryIdRequest.fulfilled,
      (state, action) => {
        if (!state.serviceByCategoryMap) {
          state.serviceByCategoryMap = {};
        }

        if (action.meta.arg.id)
          state.serviceByCategoryMap[action.meta.arg.id] =
            action.payload.services;
        else {
          state.fullServices = action.payload.services;
        }
      },
    );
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
    builder.addCase(quizQuestionsRequest.fulfilled, (state, action) => {
      state.quizQuestions = action.payload.questions.sort((a, b) => {
        return a.order - b.order;
      });
      if (!state.quizAnswers) state.quizAnswers = {};
      for (let i = 0; i < action.payload.questions.length; i++) {
        const userAnswer = action.payload.questions[i].userAnswer;
        if (userAnswer != null) {
          state.quizAnswers[action.payload.questions[i].id] = userAnswer;
        }
      }
    });
    builder.addCase(quizAnswerRequest.fulfilled, (state, action) => {
      // if (!state.quizAnswers) state.quizAnswers = {};
      //
      // state.quizAnswers[action.meta.arg.questionId] =
      //   action.meta.arg.selectedOptions;
    });

    builder.addCase(postBookingConfirmRequest.fulfilled, (state, action) => {
      state.appointmentDate = undefined;
      // state.point = undefined;
      state.selectedServices = [];
      state.selectedSpecialist = undefined;
      // state.textAddress = undefined;

      // if (!state.quizAnswers) state.quizAnswers = {};
      //
      // state.quizAnswers[action.meta.arg.questionId] =
      //   action.meta.arg.selectedOptions;
    });
    builder.addCase(getMainDashboardRequest.fulfilled, (state, action) => {
      state.categories = action.payload.data.categories;
      state.specialists = action.payload.data.masters;
      state.recommendedServices = action.payload.data.recommendations;
      state.currentOrder = action.payload.data.currentOrder;
      state.repeatOrder = action.payload.data.repeatOrder;
      if (state.user) state.user.name = action.payload.userName;
    });
    builder.addCase(getServiceDetailRequest.fulfilled, (state, action) => {
      if (!state.serviceFullMap) {
        state.serviceFullMap = {};
      }

      state.serviceFullMap[action.meta.arg] = action.payload.data;
    });
    builder.addCase(getUserProfileRequest.fulfilled, (state, action) => {
      state.user = action.payload.user;
      state.addresses = action.payload.user.addresses || [];
      state.payments = action.payload.user.paymentMethods || [];
    });
    builder.addCase(getUserHistoryRequest.fulfilled, (state, action) => {
      if (!state.orderHistory) state.orderHistory = [];
      state.orderHistory = action.payload.history;
    });
    builder.addCase(getGiftCardsRequest.fulfilled, (state, action) => {
      if (!state.giftCards) state.giftCards = [];
      state.giftCards = action.payload.cards;
    });
    builder.addCase(getTicketsRequest.fulfilled, (state, action) => {
      if (!state.tickets) state.tickets = [];
      state.tickets = action.payload.tickets;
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
    resetEditState(state) {
      state.isEdit = false;
      state.editSelectedSpecialist = undefined;
      state.editServices = undefined;
      state.editAppointmentDate = undefined;
      state.appointmentDate = undefined;
      state.currentOrder = undefined;
    },
    setAppointmentDate(state, action: PayloadAction<string | undefined>) {
      state.appointmentDate = action.payload;
    },
    setEditAppointmentDate(state, action: PayloadAction<string | undefined>) {
      state.editAppointmentDate = action.payload;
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
    setCurrentOrder(state, action: PayloadAction<CurrentOrder | null | undefined>) {
      state.currentOrder = action.payload ?? undefined;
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
    setQuizAnswer(state, action: PayloadAction<QuizAnswerRequest>) {
      if (!state.quizAnswers) {
        state.quizAnswers = {};
      }

      state.quizAnswers[action.payload.questionId] =
        action.payload.selectedOptions;
    },
    setQuizPage(state, action: PayloadAction<number>) {
      state.quizPage = action.payload;
    },
    setSelectedSpecialist(
      state,
      action: PayloadAction<Specialist | undefined>,
    ) {
      state.selectedSpecialist = action.payload;
    },
    setServices(state, action: PayloadAction<Service[]>) {
      state.selectedServices = action.payload;
    },
    setSelectedServiceForGiftCard(
      state,
      action: PayloadAction<Service | null | undefined>,
    ) {
      state.selectedServiceForGiftCard = action.payload ?? null;
    },
    setFcmToken(state, action: PayloadAction<string>) {
      state.fcmToken = action.payload;
    },
    setGroupBookingServices(state, action: PayloadAction<Service[]>) {
      state.groupBookingSelectedServices = action.payload;
    },
    addGroupBookingService(state, action: PayloadAction<Service>) {
      if (!state.groupBookingSelectedServices)
        state.groupBookingSelectedServices = [];
      state.groupBookingSelectedServices.push(action.payload);
    },
    removeGroupBookingService(state, action: PayloadAction<number>) {
      if (!state.groupBookingSelectedServices) return;
      state.groupBookingSelectedServices =
        state.groupBookingSelectedServices.filter(it => it.id !== action.payload);
    },
    addGroupBookingSpecialist(state, action: PayloadAction<Specialist>) {
      if (!state.groupBookingSelectedSpecialists)
        state.groupBookingSelectedSpecialists = [];
      if (state.groupBookingSelectedSpecialists.some(s => s.id === action.payload.id))
        return;
      state.groupBookingSelectedSpecialists.push(action.payload);
    },
    removeGroupBookingSpecialist(state, action: PayloadAction<number>) {
      if (!state.groupBookingSelectedSpecialists) return;
      state.groupBookingSelectedSpecialists =
        state.groupBookingSelectedSpecialists.filter(it => it.id !== action.payload);
      if (state.groupBookingSpecialistSlots) {
        const next = {...state.groupBookingSpecialistSlots};
        delete next[action.payload];
        state.groupBookingSpecialistSlots = next;
      }
    },
    setGroupBookingSpecialistSlot(
      state,
      action: PayloadAction<{specialistId: number; slot: string}>,
    ) {
      if (!state.groupBookingSpecialistSlots)
        state.groupBookingSpecialistSlots = {};
      state.groupBookingSpecialistSlots[action.payload.specialistId] =
        action.payload.slot;
    },
    setGroupBookingSpecialists(
      state,
      action: PayloadAction<Specialist[] | undefined>,
    ) {
      state.groupBookingSelectedSpecialists = action.payload ?? [];
    },
  },
});

const syncUserState = (
  state: dataState,
  action: PayloadAction<AuthRegisterVerifyCodeResponse>,
) => {
  state.user = action.payload.user;
  state.isAuthenticated = true;
  state.isPassedQuiz = action.payload.user.quizFinished || false;
  state.isInitialProfileFetched = true;
};

export const {
  setQuizAnswer,
  setPassedOnboarding,
  setPassedQuiz,
  setHiddenHints,
  setQuizPage,
  setSelectedSpecialist,
  addService,
  removeService,
  setLocation,
  setAppointmentDate,
  setServices,
  setIsEdit,
  setEditSelectedSpecialist,
  setEditServices,
  setCurrentOrder,
  setEditAppointmentDate,
  addEditService,
  removeEditService,
  resetEditState,
  setSelectedServiceForGiftCard,
  setFcmToken,
  setGroupBookingServices,
  addGroupBookingService,
  removeGroupBookingService,
  addGroupBookingSpecialist,
  removeGroupBookingSpecialist,
  setGroupBookingSpecialists,
  setGroupBookingSpecialistSlot,
} = dataSlice.actions;
dataSlice.actions;
export default dataSlice.reducer;
