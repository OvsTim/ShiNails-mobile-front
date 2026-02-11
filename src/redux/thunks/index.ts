import {createAsyncThunk} from '@reduxjs/toolkit';
import storage from 'appRedux/storage';

export * from './auth';
export * from './demo';
export * from './quiz';
export * from './main';

export const reset = createAsyncThunk('reset', () => {
  storage.clearAll();
});
