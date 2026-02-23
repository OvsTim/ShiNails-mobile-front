import {createAsyncThunk} from '@reduxjs/toolkit';
import storage from 'appRedux/storage';

export * from './auth';
export * from './booking';
export * from './demo';
export * from './main';
export * from './quiz';
export * from './profile';

export const reset = createAsyncThunk('reset', () => {
  storage.clearAll();
});
