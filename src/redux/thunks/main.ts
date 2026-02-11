import {createAsyncThunk} from '@reduxjs/toolkit';
import * as API from 'api/requests';
import {quizResponseScheme} from 'scheme/quiz.ts';
import {AppError, handleBaseError} from 'utils/handler.tsx';
import {
  categoriesResponse,
  serviceResponse,
  specialistResponse,
} from 'api/types';


const getCategoriesRequest = createAsyncThunk(
  'main/getCategories',
  async (_, {rejectWithValue}) => {
    try {
      const response = await API.Main.getCategories();
      return categoriesResponse.parse(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const getServiceByCategoryIdRequest = createAsyncThunk(
  'main/getServiceByCategoryId',
  async (id:number, {rejectWithValue}) => {
    try {
      const response = await API.Main.getServiceByCategoryId(id);
      return serviceResponse.parse(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const getSpecialistsByServiceIdRequest = createAsyncThunk(
  'main/getSpecialistsByServiceId',
  async (id:number, {rejectWithValue}) => {
    try {
      const response = await API.Main.getSpecialistsByServiceId(id);
      return specialistResponse.parse(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

export {getCategoriesRequest,getServiceByCategoryIdRequest,getSpecialistsByServiceIdRequest}
