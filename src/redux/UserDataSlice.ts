import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {
  AuthRegisterVerifyCodeResponse,
  Post,
  QuizAnswerRequest,
  QuizQuestion,
  User,
} from 'api/types';
import {
  authAppleLoginRequest,
  authGoogleLoginRequest,
  authLogoutRequest,
  authMeRequest,
  authRegisterCompleteRequest,
  authVerifyRequest,
  fetchPostsList,
  quizAnswerRequest,
  quizQuestionsRequest,
  reset,
} from './thunks';

interface dataState {
  isAuthenticated?: boolean;
  isPassedOnboarding?: boolean;
  isPassedQuiz?: boolean;
  posts: Post[];
  hiddenHints?: number[];
  fcmToken?: string;
  user?: User;
  quizQuestions?: QuizQuestion[];
  quizAnswers?: Record<number, string[]>;
  quizPage?: number;
}

const initialState = {
  isAuthenticated: false,
  isPassedOnboarding: false,
  isPassedQuiz: false,
  posts: [],
} as dataState;

const initialStateLogout = {
  isAuthenticated: false,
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
    builder.addCase(authAppleLoginRequest.fulfilled, (state, action) => {
      syncUserState(state, action);
    });

    builder.addCase(authLogoutRequest.fulfilled, () => initialStateLogout);
    builder.addCase(authMeRequest.fulfilled, (state, action) => {
      state.user = action.payload.user;
    });
    builder.addCase(fetchPostsList.fulfilled, (state, action) => {
      state.posts = action.payload;
    });
    builder.addCase(quizQuestionsRequest.fulfilled, (state, action) => {
      state.quizQuestions = action.payload.questions.sort((a, b) => {
        return a.order - b.order;
      });
    });
    builder.addCase(quizAnswerRequest.fulfilled, (state, action) => {
      // if (!state.quizAnswers) state.quizAnswers = {};
      //
      // state.quizAnswers[action.meta.arg.questionId] =
      //   action.meta.arg.selectedOptions;
    });
    builder.addCase(reset.fulfilled, () => initialStateLogout);
  },
  name: 'data',
  reducers: {
    setHiddenHints(state, action: PayloadAction<number>) {
      if (!state.hiddenHints) {
        state.hiddenHints = [action.payload];
      } else state.hiddenHints.push(action.payload);
    },
    setPassedOnboarding(state, action: PayloadAction<boolean>) {
      state.isPassedOnboarding = action.payload;
    },
    setPassedQuiz(state, action: PayloadAction<boolean>) {
      state.isPassedQuiz = action.payload;
    },
    setQuizPage(state, action: PayloadAction<number>) {
      state.quizPage = action.payload;
    },
    setQuizAnswer(state, action: PayloadAction<QuizAnswerRequest>) {
      if (!state.quizAnswers) {
        state.quizAnswers = {};
      }

      state.quizAnswers[action.payload.questionId] =
        action.payload.selectedOptions;
    },
  },
});

const syncUserState = (
  state: dataState,
  action: PayloadAction<AuthRegisterVerifyCodeResponse>,
) => {
  state.user = action.payload.user;
  state.isAuthenticated = true;
};

export const {
  setQuizAnswer,
  setPassedOnboarding,
  setPassedQuiz,
  setHiddenHints,
  setQuizPage,
} = dataSlice.actions;
dataSlice.actions;
export default dataSlice.reducer;
