import {createAsyncThunk} from '@reduxjs/toolkit';
import * as API from 'api/requests';
import {
  AddAddressBody,
  AddPaymentScheme,
  fullUserResponseScheme,
  historyResponseScheme,
  specialistResponse,
} from 'api/types';
import {AppError, handleBaseError} from 'utils/handler.tsx';


const getUserProfileRequest = createAsyncThunk(
  'profile/getUserProfile',
  async (_, {rejectWithValue}) => {
    try {
      const response = await API.Profile.getUserProfile();
      return fullUserResponseScheme.parse(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const postUserAddressesRequest = createAsyncThunk(
  'profile/postUserAddresses',
  async (data: AddAddressBody, {rejectWithValue}) => {
    try {
      const response = await API.Profile.postUserAddresses(data);
      return response.data;
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const postUserPaymentsRequest = createAsyncThunk(
  'profile/postUserPayments',
  async (data: AddPaymentScheme, {rejectWithValue}) => {
    try {
      const response = await API.Profile.postUserPayments(data);
      return response.data;
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const deleteUserAddressesRequest = createAsyncThunk(
  'profile/deleteUserAddresses',
  async (id: number, {rejectWithValue}) => {
    try {
      const response = await API.Profile.deleteUserAddresses(id);
      return response.data;
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const deleteUserPaymentsRequest = createAsyncThunk(
  'profile/deleteUserPayments',
  async (id: number, {rejectWithValue}) => {
    try {
      const response = await API.Profile.deleteUserPayments(id);
      return response.data;
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const getUserHistoryRequest = createAsyncThunk(
  'profile/getUserHistory',
  async (_, {rejectWithValue}) => {
    try {
      const response = await API.Profile.getUserHistory();
      return historyResponseScheme.parse(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

export {
  getUserHistoryRequest,
  getUserProfileRequest,
  postUserAddressesRequest,
  postUserPaymentsRequest,
  deleteUserAddressesRequest,
  deleteUserPaymentsRequest,
}
