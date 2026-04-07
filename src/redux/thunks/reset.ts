import {createAsyncThunk} from '@reduxjs/toolkit';
import storage from 'appRedux/storage';

export const reset = createAsyncThunk('reset', () => {
  storage.clearAll();
});
