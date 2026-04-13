import {createAsyncThunk} from '@reduxjs/toolkit';
import * as API from 'api/requests';
import {
  bookingAreasResponseScheme,
  bookingSpecialistsEnvelope,
  bookingValidateRespomseScheme,
} from 'api/types';
import type {Specialist} from 'api/types';
import {Asset} from 'react-native-image-picker';
import {dedupeSpecialistIdsIfSingle} from 'utils/bookingVisitSlots';
import {AppError, handleBaseError} from 'utils/handler.tsx';
import {screenLog} from 'utils/logging';
import {z} from 'zod';

function mapBookingSpecialistsPayload(raw: unknown): {specialists: Specialist[]} {
  const parsed = bookingSpecialistsEnvelope.parse(raw);
  return {
    specialists: parsed.data.map(item => {
      const extra = item as typeof item & {qualifiedServiceIds?: number[]};
      return {
        description: '',
        id: item.id,
        name: item.name,
        photoUrl: item.photoUrl ?? '',
        rating: String(item.rating),
        title: item.title,
        ...(extra.qualifiedServiceIds != null &&
        extra.qualifiedServiceIds.length > 0
          ? {qualifiedServiceIds: extra.qualifiedServiceIds}
          : {}),
      };
    }),
  };
}

const slotsEnvelope = z.object({
  data: z.array(z.number()),
  message: z.string().optional(),
  success: z.boolean(),
});

function numberToSlotLabel(n: number): string {
  if (!Number.isFinite(n)) {
    return '00:00';
  }

  if (Number.isInteger(n) && n >= 0 && n < 24) {
    return `${String(n).padStart(2, '0')}:00`;
  }

  const h = Math.floor(n / 60) % 24;
  const m = Math.round(n % 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function normalizeBookingSlotsPayload(raw: unknown): {slots: string[]} {
  if (
    raw &&
    typeof raw === 'object' &&
    'slots' in raw &&
    Array.isArray((raw as {slots: unknown}).slots)
  ) {
    const rawSlots = (raw as {slots: unknown[]}).slots;
    return {
      slots: rawSlots.map(v =>
        typeof v === 'string' ? v : numberToSlotLabel(Number(v)),
      ),
    };
  }

  const env = slotsEnvelope.safeParse(raw);
  if (env.success) {
    return {slots: env.data.data.map(numberToSlotLabel)};
  }

  return {slots: []};
}

const postBookingSpecialistsRequest = createAsyncThunk(
  'booking/postBookingSpecialists',
  async (
    params:
      | {
          serviceIds?: number[];
          appointmentDate?: string;
          appointmentId?: number;
        }
      | undefined,
    {rejectWithValue},
  ) => {
    try {
      const response = await API.Booking.postBookingSpecialists(params);

      return mapBookingSpecialistsPayload(response.data);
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
      return normalizeBookingSlotsPayload(response.data);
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
