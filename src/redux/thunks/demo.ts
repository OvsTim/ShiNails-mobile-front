import {createAsyncThunk} from '@reduxjs/toolkit';
import * as API from 'api/requests';
import {postErrorScheme, postResponseScheme} from 'scheme/demo';
import {AppError, handleBaseError} from 'utils/handler';

export const fetchPostsList = createAsyncThunk(
  'demo/fetchPostsList',
  async (_, {rejectWithValue}) => {
    try {
      const response = await API.Demo.getPostsList();
      return postResponseScheme.parse(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);
export const fetchPostsWithError = createAsyncThunk(
  'demo/fetchPostsWithError',
  async (_, {rejectWithValue}) => {
    try {
      const response = await API.Demo.getPostsListError();
      return postResponseScheme.parse(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

export const fetchPostsWithValidationError = createAsyncThunk(
  'demo/fetchPostsWithValidationError',
  async (_, {rejectWithValue}) => {
    try {
      const response = await API.Demo.getPostsList();
      return postErrorScheme.parse(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);
