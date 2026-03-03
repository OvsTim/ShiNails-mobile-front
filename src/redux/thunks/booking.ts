import {createAsyncThunk} from '@reduxjs/toolkit';
import {Asset} from 'react-native-image-picker';
import * as API from 'api/requests';
import {AppError, handleBaseError} from 'utils/handler.tsx';
import {screenLog} from 'utils/logging';
import {bookingValidateRespomseScheme} from 'api/types';

const postBookingSpecialistsRequest = createAsyncThunk(
  'booking/postBookingSpecialists',
  async (serviceIds: number[], {rejectWithValue}) => {
    try {
      const response = await API.Booking.postBookingSpecialists(serviceIds);

      // return specialistResponse.parse(response.data);
      return response.data;
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const getBookingSlotsRequest = createAsyncThunk(
  'booking/getBookingSlots',
  async (
    data: {
      date: string;
      totalDuration: number;
      specialistId?: number;
    },
    {rejectWithValue},
  ) => {
    try {
      const response = await API.Booking.getBookingSlots(
        data.date,
        data.totalDuration,
        data.specialistId,
      );

      screenLog.info('response', JSON.stringify(response.data));
      // return mainScreenResponseScheme.parse(response.data);
      return response.data;
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const postBookingConfirmRequest = createAsyncThunk(
  'booking/postBookingConfirm',
  async (
    data: {
      specialistId: number;
      appointmentDate: string;
      serviceIds: number[];
      address: string;
      comment: string;
      locationCoords: {
        lat: number;
        lng: number;
      };
    },
    {rejectWithValue},
  ) => {
    try {
      const response = await API.Booking.postBookingConfirm(
        data.specialistId,
        data.appointmentDate,
        data.serviceIds,
        data.address,
        data.comment,
        data.locationCoords,
      );

      console.log('response', JSON.stringify(response.data));
      // return mainScreenResponseScheme.parse(response.data);
      return response.data;
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const postBookingCancelRequest = createAsyncThunk(
  'booking/postBookingCancel',
  async (id: number, {rejectWithValue}) => {
    try {
      const response = await API.Booking.postBookingCancel(id);

      return response.data;
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const postBookingEditRequest = createAsyncThunk(
  'booking/postBookingEdit',
  async (
    data: {
      id: number;
      data: {
        specialistId?: number;
        appointmentDate?: string;
        serviceIds?: number[];
        address?: string;
        comment?: string;
      };
    },
    {rejectWithValue},
  ) => {
    try {
      const response = await API.Booking.postBookingEdit(data.id, data.data);

      return response.data;
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const postReviewCreateRequest = createAsyncThunk(
  'booking/postReviewCreate',
  async (
    data: {
      appointmentId: number;
      rating: number;
      comment: string;
      images: string[];
      isRecommended?: boolean;
    },
    {rejectWithValue},
  ) => {
    try {
      const response = await API.Booking.postReviewCreate(data);

      return response.data;
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const postReviewCreateWithAttachmentsRequest = createAsyncThunk(
  'booking/postReviewCreateWithAttachments',
  async (
    data: {
      appointmentId: number;
      rating: number;
      comment: string;
      isRecommended?: boolean;
      assets: Asset[];
    },
    {rejectWithValue},
  ) => {
    try {
      if (data.assets.length === 0) {
        const response = await API.Booking.postReviewCreate({
          appointmentId: data.appointmentId,
          rating: data.rating,
          comment: data.comment,
          images: [],
          isRecommended: data.isRecommended,
        });
        return response.data;
      }
      const imageUrls: string[] = [];
      for (const asset of data.assets) {
        const response = await API.Profile.uploadImage(asset);
        if (response.data?.imageUrl) {
          imageUrls.push(response.data.imageUrl);
        }
      }
      const response = await API.Booking.postReviewCreate({
        appointmentId: data.appointmentId,
        rating: data.rating,
        comment: data.comment,
        images: imageUrls,
        isRecommended: data.isRecommended,
      });
      return response.data;
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const postBookingValidateRequest = createAsyncThunk(
  'booking/postBookingValidate',
  async (
    data: {
      specialistId: number;
      serviceIds: number[];
      appointmentDate: string;
      giftCardCode?: string;
      appointmentId?: number;
    },
    {rejectWithValue},
  ) => {
    try {
      const response = await API.Booking.postBookingValidate(
        data.specialistId,
        data.serviceIds,
        data.appointmentDate,
        data.giftCardCode,
        data.appointmentId,
      );

      return bookingValidateRespomseScheme.parse(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

export {
  getBookingSlotsRequest,
  postBookingCancelRequest,
  postBookingConfirmRequest,
  postBookingEditRequest,
  postBookingSpecialistsRequest,
  postBookingValidateRequest,
  postReviewCreateRequest,
  postReviewCreateWithAttachmentsRequest,
};
