import {createAsyncThunk} from '@reduxjs/toolkit';
import * as API from 'api/requests';
import {
  categoriesResponse,
  masterResponseScheme,
  mainScreenResponseScheme,
  mastersByCategoryResponse,
  reviewsListResponseScheme,
  serviceFullResponseScheme,
  serviceResponse,
  specialistResponse,
} from 'api/types';
import {AppError, handleBaseError} from 'utils/handler.tsx';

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

const getMainDashboardRequest = createAsyncThunk(
  'main/getMainDashboard',
  async (_, {rejectWithValue}) => {
    try {
      const response = await API.Main.getMainDashboard();
      console.log(
        '[main][thunk][dashboard] response',
        JSON.stringify(response.data),
      );
      return mainScreenResponseScheme.parse(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const getServiceByCategoryIdRequest = createAsyncThunk(
  'main/getServiceByCategoryId',
  async (
    data: {id?: number; mode?: 'append' | 'replace'; page?: number},
    {rejectWithValue},
  ) => {
    try {
      const response = await API.Main.getServiceByCategoryId({
        categoryId: data.id,
        page: data.page,
      });
      const parsed = serviceResponse.parse(response.data);
      if (data.id != null && parsed.services) {
        parsed.services = parsed.services.map(s => ({
          ...s,
          categoryId: s.categoryId ?? data.id,
        }));
      }

      return parsed;
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const getSpecialistsByServiceIdRequest = createAsyncThunk(
  'main/getSpecialistsByServiceId',
  async (id: number, {rejectWithValue}) => {
    try {
      const response = await API.Main.getSpecialistsByServiceId(id);
      return specialistResponse.parse(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const getSpecialistsDetailRequest = createAsyncThunk(
  'main/getSpecialistsDetail',
  async (id: number, {rejectWithValue}) => {
    try {
      const response = await API.Main.getSpecialistsDetail(id);
      return masterResponseScheme.parse(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const getMastersByCategoryRequest = createAsyncThunk(
  'main/getMastersByCategory',
  async (
    data:
      | number
      | {
          categoryId: number;
          mode?: 'append' | 'replace';
          page?: number;
          limit?: number;
        },
    {rejectWithValue},
  ) => {
    try {
      const normalized =
        typeof data === 'number'
          ? {categoryId: data, page: 1, limit: 20}
          : {
              categoryId: data.categoryId,
              page: data.page ?? 1,
              limit: data.limit ?? 20,
            };
      const response = await API.Main.getMastersByCategory(normalized);
      return mastersByCategoryResponse.parse(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const getServiceDetailRequest = createAsyncThunk(
  'main/getServiceDetailRequest',
  async (id: number, {rejectWithValue}) => {
    try {
      const response = await API.Main.getServiceDetail(id);
      return serviceFullResponseScheme.parse(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const getMasterReviewsRequest = createAsyncThunk(
  'main/getMasterReviews',
  async (masterId: number, {rejectWithValue}) => {
    try {
      const response = await API.Main.getMasterReviews(masterId);
      const parsed = reviewsListResponseScheme.parse(response.data);
      return parsed.data;
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const getServiceReviewsRequest = createAsyncThunk(
  'main/getServiceReviews',
  async (serviceId: number, {rejectWithValue}) => {
    try {
      const response = await API.Main.getServiceReviews(serviceId);
      const parsed = reviewsListResponseScheme.parse(response.data);
      return parsed.data;
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

export {
  getCategoriesRequest,
  getMainDashboardRequest,
  getMasterReviewsRequest,
  getMastersByCategoryRequest,
  getServiceByCategoryIdRequest,
  getServiceDetailRequest,
  getServiceReviewsRequest,
  getSpecialistsByServiceIdRequest,
  getSpecialistsDetailRequest,
};
