import {createSlice, PayloadAction} from '@reduxjs/toolkit';
import {Post} from 'api/types';
import {fetchPostsList, reset, signIn} from './thunks';

interface dataState {
  isAuthenticated?: boolean;
  isPassedOnboarding?: boolean;
  isPassedQuiz?: boolean;
  posts: Post[];
  hiddenHints?: number[];
  fcmToken?: string;
}

const initialState = {
  isAuthenticated: false,
  isPassedOnboarding: false,
  isPassedQuiz: false,
  posts: [],
} as dataState;

const dataSlice = createSlice({
  initialState,
  extraReducers: builder => {
    // builder.addCase(signIn.fulfilled, state => {
    //   state.isAuthenticated = true;
    // });
    builder.addCase(fetchPostsList.fulfilled, (state, action) => {
      state.posts = action.payload;
    });
    builder.addCase(reset.fulfilled, () => initialState);
  },
  name: 'data',
  reducers: {
    setAuthData(state, action) {
      state.isAuthenticated = action.payload;
    },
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
  },
});

export const {setAuthData, setPassedOnboarding, setPassedQuiz, setHiddenHints} =
  dataSlice.actions;
dataSlice.actions;
export default dataSlice.reducer;
