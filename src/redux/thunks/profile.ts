import {createAsyncThunk} from '@reduxjs/toolkit';
import * as API from 'api/requests';
import {
  AddAddressBody,
  fullUserResponseScheme,
  giftCardResponseScheme,
  giftCardsResponseScheme,
  historyResponseScheme,
  notificationsResponseScheme,
  ticketResponseScheme,
  userNotificationSettingsResponseScheme,
  userProfilePersonalResponseScheme,
} from 'api/types';

// Used only for getUserHistoryRequest
import storage, {AUTH_SETTINGS} from 'appRedux/storage';
import {Asset} from 'react-native-image-picker';
import {AppError, handleBaseError} from 'utils/handler.tsx';
import {reset} from './reset';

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

const patchUserAddressRequest = createAsyncThunk(
  'profile/patchUserAddress',
  async (payload: {id: number; data: AddAddressBody}, {rejectWithValue}) => {
    try {
      const response = await API.Profile.patchUserAddress(
        payload.id,
        payload.data,
      );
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

const getUserNotificationsRequest = createAsyncThunk(
  'profile/getUserNotifications',
  async (_, {rejectWithValue}) => {
    try {
      const response = await API.Profile.getUserNotifications();
      return notificationsResponseScheme.parse(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const deleteUserProfileRequest = createAsyncThunk(
  'profile/deleteUserProfile',
  async (_, {dispatch, rejectWithValue}) => {
    try {
      const response = await API.Profile.deleteUserProfile();
      storage.remove(AUTH_SETTINGS.ACCESS_TOKEN);
      storage.remove(AUTH_SETTINGS.REFRESH_TOKEN);
      await dispatch(reset());
      return response.data;
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const postGiftCardPaymentSessionRequest = createAsyncThunk(
  'profile/postGiftCardPaymentSession',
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

const purchaseGiftCardRequest = createAsyncThunk(
  'profile/purchaseGiftCard',
  async (
    data: {
      type: 'physical' | 'digital';
      valueType: 'amount' | 'service';
      recipientEmail: string;
      amount?: number;
      serviceId?: number;
      contactName?: string;
      contactPhone?: string;
      deliveryAddress?: string;
      paymentToken?: string;
      providerToken?: string;
    },
    {rejectWithValue},
  ) => {
    try {
      const response = await API.Profile.purchaseGiftCard(data);

      return response.data as Record<string, unknown> & {
        data?: {id: number; code: string};
        giftCardId?: number;
        code?: string;
        redirectUrl?: string;
        confirmationUrl?: string;
      };
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const downloadGiftCardRequest = createAsyncThunk(
  'profile/downloadGiftCard',
  async (id: number, {rejectWithValue}) => {
    try {
      const token = storage.getString(AUTH_SETTINGS.ACCESS_TOKEN) ?? '';
      const res = await API.Profile.downloadGiftCard(id, token);
      return res.path();
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const getGiftCardsRequest = createAsyncThunk(
  'profile/getGiftCards',
  async (_, {rejectWithValue}) => {
    try {
      const response = await API.Profile.getGiftCards();

      return giftCardsResponseScheme.parse(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

export type PostVerifyGiftCardArg =
  | string
  | {code: string; serviceIds: number[]};

const postVerifyGiftCardRequest = createAsyncThunk(
  'profile/postVerifyGiftCard',
  async (arg: PostVerifyGiftCardArg, {rejectWithValue}) => {
    try {
      const code = typeof arg === 'string' ? arg : arg.code;
      const serviceIds = typeof arg === 'string' ? [] : arg.serviceIds;
      if (serviceIds.length === 0) {
        return rejectWithValue(
          new AppError('GiftCard', 'NO_SERVICES_FOR_GIFT'),
        );
      }

      const response = await API.Booking.postBookingGiftUse({
        giftCode: code,
        serviceIds,
      });

      const envelope = response.data as {
        data?: {
          currentPrice?: number;
          discountServiceId?: number | null;
          giftCardId?: number;
          giftcard_type?: 'balance' | 'service';
          previousPrice?: number;
          service_id?: number | null;
        };
        success?: boolean;
      };
      const d = envelope.data ?? {};
      const card = {
        balance:
          d.currentPrice != null ? String(d.currentPrice) : undefined,
        code,
        expiresAt: '',
        serviceId: d.discountServiceId ?? d.service_id ?? null,
        serviceName: null,
        valueType:
          d.giftcard_type === 'service' ? ('service' as const) : ('amount' as const),
      };

      return giftCardResponseScheme.parse({
        card,
        success: envelope.success ?? true,
      });
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const getTicketsRequest = createAsyncThunk(
  'profile/getTickets',
  async (_, {rejectWithValue}) => {
    try {
      const response = await API.Profile.getTickets();

      return ticketResponseScheme.parse(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const createTicketRequest = createAsyncThunk(
  'profile/createTicket',
  async (data: {message: string; images: string[]}, {rejectWithValue}) => {
    try {
      const response = await API.Profile.createTicket(
        data.message,
        data.images,
      );

      return response.data;
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const createTicketWithAttachmentsRequest = createAsyncThunk(
  'profile/createTicketWithAttachments',
  async (
    data: {message: string; assets: Asset[]; email?: string},
    {rejectWithValue},
  ) => {
    try {
      if (data.assets.length === 0) {
        const response = await API.Profile.createTicket(
          data.message,
          [],
          data.email,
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

      const response = await API.Profile.createTicket(
        data.message,
        imageUrls,
        data.email,
      );
      return response.data;
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const deleteTicketRequest = createAsyncThunk(
  'profile/deleteTicket',
  async (id: number, {rejectWithValue}) => {
    try {
      await API.Profile.deleteTicket(id);
      return id;
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const postUserFcmTokenRequest = createAsyncThunk(
  'profile/postUserFcmToken',
  async (token: string, {rejectWithValue}) => {
    try {
      const response = await API.Profile.postUserFcmToken(token);

      return response.data;
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const patchUserProfilePersonalRequest = createAsyncThunk(
  'profile/patchUserProfilePersonal',
  async (
    data: {
      name?: string;
      email?: string;
      phone?: string;
    },
    {rejectWithValue},
  ) => {
    try {
      const response = await API.Profile.patchUserProfilePersonal(data);
      return userProfilePersonalResponseScheme.parse(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const patchUserNotificationSettingsRequest = createAsyncThunk(
  'profile/patchUserNotificationSettings',
  async (
    data: {
      orders?: boolean;
      promos?: boolean;
      reminders?: boolean;
    },
    {rejectWithValue},
  ) => {
    try {
      const response = await API.Profile.patchUserNotificationSettings(data);
      return userNotificationSettingsResponseScheme.parse(response.data);
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const postUserLanguageRequest = createAsyncThunk(
  'profile/postUserLanguage',
  async (select: 'en' | 'ar', {rejectWithValue}) => {
    try {
      const response = await API.Profile.postUserLanguage(select);
      return response.data;
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const uploadImageRequest = createAsyncThunk(
  'profile/uploadImage',
  async (asset: Asset, {rejectWithValue}) => {
    try {
      const response = await API.Profile.uploadImage(asset);

      return response.data;
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

export {
  createTicketRequest,
  createTicketWithAttachmentsRequest,
  deleteTicketRequest,
  deleteUserAddressesRequest,
  deleteUserPaymentsRequest,
  deleteUserProfileRequest,
  downloadGiftCardRequest,
  getGiftCardsRequest,
  getTicketsRequest,
  getUserHistoryRequest,
  getUserNotificationsRequest,
  getUserProfileRequest,
  patchUserAddressRequest,
  postGiftCardPaymentSessionRequest,
  postUserAddressesRequest,
  postUserFcmTokenRequest,
  patchUserNotificationSettingsRequest,
  patchUserProfilePersonalRequest,
  postUserLanguageRequest,
  postVerifyGiftCardRequest,
  purchaseGiftCardRequest,
};
