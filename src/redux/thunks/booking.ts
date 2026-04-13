import {createAsyncThunk} from '@reduxjs/toolkit';
import * as API from 'api/requests';
import {
  bookingAreasResponseScheme,
  bookingValidateRespomseScheme,
} from 'api/types';
import {Asset} from 'react-native-image-picker';
import {dedupeSpecialistIdsIfSingle} from 'utils/bookingVisitSlots';
import {AppError, handleBaseError} from 'utils/handler.tsx';
import {screenLog} from 'utils/logging';

const postBookingSpecialistsRequest = createAsyncThunk(
  'booking/postBookingSpecialists',
  async (
    params:
      | {
          serviceIds?: number[];
          appointmentDate?: string;
          appointmentId?: number;
          categoryId?: number;
        }
      | undefined,
    {rejectWithValue},
  ) => {
    try {
      const response = await API.Booking.postBookingSpecialists(params);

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
      totalDuration?: number;
      specialistId?: number;
      serviceIds?: number[];
      appointmentId?: number;
    },
    {rejectWithValue},
  ) => {
    try {
      const response = await API.Booking.getBookingSlots(data);

      screenLog.info('response', JSON.stringify(response.data));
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
      specialistIds: number[];
      appointmentDates: string[];
      serviceIds: number[];
      address: string;
      comment: string;
      locationCoords: {
        lat: number;
        lng: number;
      };
      giftCardCode?: string;
      paymentToken?: string;
      providerToken?: string;
      paymentMethodType?: string;
      applePayToken?: string;
      googlePayToken?: Record<string, unknown>;
    },
    {rejectWithValue},
  ) => {
    try {
      const response = await API.Booking.postBookingConfirm(data);

      console.log('response', JSON.stringify(response.data));
      return response.data as Record<string, unknown> & {
        confirmationUrl?: string;
        redirectUrl?: string;
      };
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
        specialistIds?: number[];
        appointmentDates?: string[];
        serviceIds?: number[];
        address?: string;
        comment?: string;
        paymentToken?: string;
        providerToken?: string;
      };
    },
    {rejectWithValue},
  ) => {
    try {
      const response = await API.Booking.postBookingEdit(data.id, data.data);

      return response.data as Record<string, unknown> & {
        confirmationUrl?: string;
        redirectUrl?: string;
      };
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

const postReviewCreatePayload = (data: {
  appointmentId?: number;
  specialistId?: number;
  serviceId?: number;
  rating: number;
  comment: string;
  images: string[];
  isRecommended?: boolean;
}) => ({
  ...(data.appointmentId != null && {appointmentId: data.appointmentId}),
  ...(data.specialistId != null && {specialistId: data.specialistId}),
  ...(data.serviceId != null && {serviceId: data.serviceId}),
  comment: data.comment,
  images: data.images,
  isRecommended: data.isRecommended,
  rating: data.rating,
});

const postReviewCreateWithAttachmentsRequest = createAsyncThunk(
  'booking/postReviewCreateWithAttachments',
  async (
    data: {
      appointmentId?: number;
      specialistId?: number;
      serviceId?: number;
      rating: number;
      comment: string;
      isRecommended?: boolean;
      assets: Asset[];
    },
    {rejectWithValue},
  ) => {
    try {
      if (data.assets.length === 0) {
        const response = await API.Booking.postReviewCreate(
          postReviewCreatePayload({
            ...data,
            images: [],
          }),
        );
        return response.data;
      }

      const imageUrls: string[] = [];
      for (const asset of data.assets) {
        const response = await API.Profile.uploadImage(asset);
        if (response.data?.imageUrl) {
          imageUrls.push(response.data.imageUrl);
        }
      }

      const response = await API.Booking.postReviewCreate(
        postReviewCreatePayload({
          ...data,
          images: imageUrls,
        }),
      );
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
      appointmentDate?: string;
      appointmentDates?: string[];
      serviceIds: number[];
      specialistIds?: number[];
      giftCardCode?: string;
      appointmentId?: number;
    },
    {rejectWithValue},
  ) => {
    try {
      const payload =
        data.specialistIds != null && data.specialistIds.length > 0
          ? {
              ...data,
              specialistIds: dedupeSpecialistIdsIfSingle(data.specialistIds),
            }
          : data;
      const response = await API.Booking.postBookingValidate(payload);

      return bookingValidateRespomseScheme.parse(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const getBookingAreaRequest = createAsyncThunk(
  'booking/getBookingArea',
  async (_, {rejectWithValue}) => {
    try {
      const response = await API.Booking.getBookingArea();

      return bookingAreasResponseScheme.parse(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const postBookingPaymentSessionRequest = createAsyncThunk(
  'booking/postBookingPaymentSession',
  async (data: {amount: number}, {rejectWithValue}) => {
    try {
      const response = await API.Checkout.postPaymentSession(data);
      return API.Checkout.extractPaymentSession(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const postBookingGroup = createAsyncThunk(
  'booking/postBookingGroup',
  async (
    data: {
      name: string;
      phoneNumber: string;
      numberOfPeople: number;
      comment: string;
      address: string;
      locationCoords: {
        lat: number;
        lng: number;
      };
    },
    {rejectWithValue},
  ) => {
    try {
      const response = await API.Booking.postBookingGroup(data);

      return response.data;
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

export {
  getBookingAreaRequest,
  getBookingSlotsRequest,
  postBookingCancelRequest,
  postBookingConfirmRequest,
  postBookingEditRequest,
  postBookingGroup,
  postBookingPaymentSessionRequest,
  postBookingSpecialistsRequest,
  postBookingValidateRequest,
  postReviewCreateRequest,
  postReviewCreateWithAttachmentsRequest,
};
