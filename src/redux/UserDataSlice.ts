import {createSlice} from '@reduxjs/toolkit';
import {Post} from 'api/types';
import {fetchPostsList, reset, signIn} from './thunks';

interface dataState {
  isAuthenticated?: boolean;
  posts: Post[];
}

const initialState = {isAuthenticated: false, posts: []} as dataState;

const dataSlice = createSlice({
  initialState,
  extraReducers: builder => {
    builder.addCase(signIn.fulfilled, state => {
      state.isAuthenticated = true;
    });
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
  },
});

export const {setAuthData} = dataSlice.actions;
export default dataSlice.reducer;
