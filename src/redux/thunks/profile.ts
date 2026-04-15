import {createAsyncThunk} from '@reduxjs/toolkit';
import * as API from 'api/requests';
import type {GiftCardPurchaseApiBody} from 'api/requests/profile';
import {addressScheme} from 'scheme/profile.ts';
import {z} from 'zod';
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
import {thunkLog} from 'utils/logging';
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

/** GET /api/v1/user/addresses — updates only `state.data.addresses` (no personal/payments/settings). */
const getUserAddressesRequest = createAsyncThunk(
  'profile/getUserAddresses',
  async (_, {rejectWithValue}) => {
    try {
      const response = await API.Profile.getUserAddresses();
      const raw = Array.isArray(response.data?.data)
        ? response.data.data
        : [];
      return z.array(addressScheme).parse(raw);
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
      thunkLog.info(
        '[profile][history] raw response',
        JSON.stringify(response.data),
      );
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
      thunkLog.info(
        '[profile][notifications] raw response',
        JSON.stringify(response.data),
      );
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

export type PurchaseGiftCardThunkArg = {
  type: 'physical' | 'digital';
  valueType: 'amount' | 'service';
  recipientEmail: string;
  amount?: number;
  serviceId?: number;
  contactPhone?: string;
  /** Saved card row id when user picks a stored card (not new card). */
  savedPaymentMethod?: number | null;
  paymentMethod?: 'CARD' | 'GOOGLE_PAY' | 'APPLE_PAY';
  walletToken?: string;
};

const purchaseGiftCardRequest = createAsyncThunk(
  'profile/purchaseGiftCard',
  async (data: PurchaseGiftCardThunkArg, {rejectWithValue}) => {
    try {
      const body: GiftCardPurchaseApiBody = {
        cardType: data.type,
        email: data.recipientEmail.trim(),
        paymentMethod: data.paymentMethod ?? 'CARD',
      };
      if (data.valueType === 'amount' && data.amount != null) {
        body.balance = data.amount;
      } else if (data.valueType === 'service' && data.serviceId != null) {
        body.serviceId = data.serviceId;
      }
      if (
        data.savedPaymentMethod != null &&
        Number.isFinite(data.savedPaymentMethod)
      ) {
        body.savedPaymentMethod = data.savedPaymentMethod;
      }
      if (data.walletToken != null && data.walletToken.trim() !== '') {
        body.walletToken = data.walletToken.trim();
      }
      if (data.type === 'physical') {
        const phone = data.contactPhone?.trim();
        if (phone) {
          body.phone = phone;
        }
      }

      const response = await API.Profile.purchaseGiftCard(body);
      const envelope = response.data;
      const d = envelope?.data;
      const paymentURL =
        d?.paymentURL != null && d.paymentURL !== '' ? d.paymentURL : undefined;

      return {
        confirmationUrl: paymentURL,
        data: d,
        externalInvoiceId: d?.externalInvoiceId,
        giftCardId: d?.giftCardId,
        internalInvoiceId: d?.invoiceId,
        invoiceId: d?.invoiceId,
        payment_required: d?.payment_required,
        payment_status: d?.payment_status,
        paymentURL,
        redirectUrl: paymentURL,
        success: envelope?.success,
      };
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      return rejectWithValue(error);
    }
  },
);

const downloadGiftCardRequest = createAsyncThunk(
  'profile/downloadGiftCard',
  async (externalInvoiceId: string, {rejectWithValue}) => {
    thunkLog.info(`[gift-card PDF] thunk start id=${externalInvoiceId}`);
    try {
      const token = storage.getString(AUTH_SETTINGS.ACCESS_TOKEN) ?? '';
      const res = await API.Profile.downloadGiftCard(externalInvoiceId, token);
      const path = res.path();
      thunkLog.info(`[gift-card PDF] thunk ok path=${path}`);
      return path;
    } catch (er) {
      const error: AppError = handleBaseError(er, true);
      thunkLog.error(
        `[gift-card PDF] thunk failed name=${error.name} message=${error.message}`,
      );
      return rejectWithValue(error);
    }
  },
);

const getGiftCardsRequest = createAsyncThunk(
  'profile/getGiftCards',
  async (_, {rejectWithValue}) => {
    try {
      const response = await API.Profile.getGiftCards();
      thunkLog.info(
        `[my-gift-cards] raw response.data=${JSON.stringify(response.data)}`,
      );
      const parsed = giftCardsResponseScheme.parse(response.data);
      thunkLog.info(
        `[my-gift-cards] parsed cards=${JSON.stringify(parsed.cards)} success=${String(parsed.success)}`,
      );
      return parsed;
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
        [],
        undefined,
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
      const response = await API.Profile.createTicket(
        data.message,
        data.assets,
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
  getUserAddressesRequest,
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
