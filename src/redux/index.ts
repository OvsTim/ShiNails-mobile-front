import {configureStore} from '@reduxjs/toolkit';
import {reduxStorage} from 'appRedux/storage';
import {TypedUseSelectorHook, useDispatch, useSelector} from 'react-redux';
import {combineReducers} from 'redux';
import {persistReducer} from 'redux-persist';
import dataSlice from './UserDataSlice';

const dataPersistConfig = {
  // Don't persist so each cold start we re-fetch profile; quiz completion from GET /quiz/position only
  blacklist: [
    'isInitialProfileFetched',
    /** Set only from GET /quiz/position on splash (not restored from disk) */
    'isPassedQuiz',
    'isEdit',
    'editSelectedSpecialist',
    'editServices',
    'editAppointmentDate',
    'selectedServices',
    'selectedSpecialist',
    'selectedVisitSlots',
    'bookingPaymentSelection',
    'giftCardPaymentSelection',
    'selectedServiceForGiftCard',
    'purchaseGiftCardDraft',
    /** Quiz: resume only from GET /api/v1/quiz/position — do not restore pager/answers from disk */
    'isQuizPositionFetched',
    /** Session-only; cold start follows GET /quiz/position, not stale Skip from disk */
    'quizSkippedByUser',
    'quizAnswers',
    'quizPage',
    'quizPosition',
  ],

  key: 'data',

  storage: reduxStorage,
};

const AppReducer = combineReducers({
  data: persistReducer(dataPersistConfig, dataSlice),
});

const store = configureStore({
  devTools: process.env.NODE_ENV !== 'production',
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
  reducer: AppReducer,
});

export type AppDispatch = typeof store.dispatch;
export type RootState = ReturnType<typeof AppReducer>;
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
export default store;
