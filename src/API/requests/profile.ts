import {axiosApiInstance} from 'api/index.ts';
import {
  AddAddressBody,
  FullUserResponse,
  HistoryResponse,
  NotificationsResponse,
} from 'api/types';
import ReactNativeBlobUtil from 'react-native-blob-util';
import {Asset} from 'react-native-image-picker';
import {base_url} from 'utils/enviroment.ts';
import {apiLog} from 'utils/logging';

const getUserAddresses = () =>
  axiosApiInstance.get('api/v1/user/addresses');

const getUserProfile = () =>
  Promise.all([
    axiosApiInstance.get('api/v1/user/profile/personal'),
    axiosApiInstance.get('api/v1/user/addresses'),
    axiosApiInstance.get('api/v1/user/profile/payment-methods'),
    axiosApiInstance.get('api/v1/user/notification-settings'),
  ]).then(([personalRes, addressesRes, paymentMethodsRes, settingsRes]) => {
    const addressesData = Array.isArray(addressesRes.data?.data)
      ? addressesRes.data.data
      : [];

    return {
      data: {
        success: true,
        user: {
          // Keep raw API address shape for zod transform in addressScheme.
          addresses: addressesData,
          authProvider: 'email',
          email: personalRes.data?.data?.email ?? null,
          id: personalRes.data?.data?.id,
          name: personalRes.data?.data?.name ?? '',
          notifyOrders: settingsRes.data?.data?.orders ?? false,
          notifyPromos: settingsRes.data?.data?.promos ?? false,
          notifyReminders: settingsRes.data?.data?.reminders ?? false,
          // Keep raw API payment shape for zod transform in paymentScheme.
          paymentMethods: paymentMethodsRes.data?.data ?? [],
          phoneNumber: personalRes.data?.data?.phone ?? null,
          quizAnswers: [],
          quizFinished: null,
        },
      },
    } as {data: FullUserResponse};
  });

const postUserAddresses = (data: AddAddressBody) =>
  axiosApiInstance.post('api/v1/user/address', {
    lat: data.coords.lat,
    lng: data.coords.lng,
    name: data.title || data.addressLine,
  });

const patchUserAddress = (id: number, data: AddAddressBody) =>
  axiosApiInstance.patch(`api/v1/user/address/${id}`, {
    lat: data.coords.lat,
    lng: data.coords.lng,
    name: data.title || data.addressLine,
  });

const deleteUserAddresses = (id: number) =>
  axiosApiInstance.delete(`api/v1/user/address/${id}`);

const deleteUserPayments = (id: number) =>
  axiosApiInstance.delete(`api/v1/user/profile/payment-method/${id}`);

const getUserHistory = () =>
  axiosApiInstance.get<HistoryResponse>('api/v1/user/profile/visit-history');

const getUserNotifications = () =>
  axiosApiInstance.get<NotificationsResponse>('api/v1/user/notifications');

const deleteUserProfile = () =>
  axiosApiInstance.delete('user/account', {isLogout: true});

const postUserFcmToken = (token: string) =>
  axiosApiInstance.post('api/v1/users/notification-allow', {token});

const patchUserProfilePersonal = (data: {
  name?: string;
  email?: string;
  phone?: string;
}) => axiosApiInstance.patch('api/v1/user/profile/personal', data);

const patchUserNotificationSettings = (data: {
  orders?: boolean;
  promos?: boolean;
  reminders?: boolean;
}) => axiosApiInstance.patch('api/v1/user/notification-settings', data);

const postUserLanguage = (select: 'en' | 'ar') =>
  axiosApiInstance.post('api/v1/user/language', {select});

/** POST /api/v1/gift-card/purchase — OpenAPI GiftCardPurchaseRequest */
export type GiftCardPurchaseApiBody = {
  email: string;
  paymentMethod: 'CARD' | 'GOOGLE_PAY' | 'APPLE_PAY';
  balance?: number | null;
  serviceId?: number | null;
  savedPaymentMethod?: number | null;
  walletToken?: string | null;
  phone?: string | null;
  cardType?: 'physical' | 'digital' | null;
};

/** POST /api/v1/gift-card/purchase — SuccessEnvelope.data GiftCardPurchaseResponse */
export type GiftCardPurchaseApiData = {
  paymentURL?: string | null;
  invoiceId?: number;
  externalInvoiceId?: string;
  giftCardId?: number;
  cardType?: 'balance' | 'service';
  payment_required?: boolean | null;
  payment_status?: 'pending' | 'paid' | 'failed' | null;
};

const purchaseGiftCard = (body: GiftCardPurchaseApiBody) => {
  const payload: Record<string, unknown> = {
    email: body.email,
    paymentMethod: body.paymentMethod,
  };
  if (body.balance != null) {
    payload.balance = body.balance;
  }
  if (body.serviceId != null) {
    payload.serviceId = body.serviceId;
  }
  if (body.savedPaymentMethod != null) {
    payload.savedPaymentMethod = body.savedPaymentMethod;
  }
  if (body.walletToken != null && body.walletToken !== '') {
    payload.walletToken = body.walletToken;
  }
  if (body.phone != null && body.phone !== '') {
    payload.phone = body.phone;
  }
  if (body.cardType != null) {
    payload.cardType = body.cardType;
  }

  return axiosApiInstance.post<{
    data?: GiftCardPurchaseApiData;
    message?: string;
    success?: boolean;
  }>('api/v1/gift-card/purchase', payload);
};

const downloadGiftCard = (externalInvoiceId: string, authToken: string) => {
  const url = `${base_url}api/v1/gift-card/download/${encodeURIComponent(
    externalInvoiceId,
  )}`;
  apiLog.info(
    `[gift-card PDF] GET url=${url} externalInvoiceId=${externalInvoiceId} hasAuthToken=${Boolean(
      authToken?.length,
    )}`,
  );
  return ReactNativeBlobUtil.config({appendExt: 'pdf', fileCache: true})
    .fetch('GET', url, {
      Accept: '*/*',
      Authorization: `Bearer ${authToken}`,
    })
    .then(res => {
      let status: number | undefined;
      try {
        status = res.info().status;
      } catch {
        apiLog.warn('[gift-card PDF] res.info() failed');
      }
      const filePath = res.path();
      apiLog.info(
        `[gift-card PDF] response status=${String(status)} path=${filePath}`,
      );
      if (status != null && (status < 200 || status >= 300)) {
        apiLog.error(`[gift-card PDF] non-success HTTP status=${status}`);
      }
      return res;
    })
    .catch(err => {
      apiLog.error(
        `[gift-card PDF] fetch error: ${err instanceof Error ? err.message : String(err)}`,
      );
      throw err;
    });
};

const getGiftCards = () =>
  axiosApiInstance.get('api/v1/users/my-gift-cards');

const buildSupportCreateFormData = (
  text: string,
  assets: Asset[],
  email?: string,
) => {
  const formData = new FormData();
  formData.append('text', text);
  if (email != null && email !== '') {
    formData.append('email', email);
  }

  for (const asset of assets) {
    formData.append('image', {
      name: asset.fileName ?? 'image.jpg',
      type: asset.type ?? 'image/jpeg',
      uri: asset.uri,
    });
  }

  return formData;
};

const createTicket = (text: string, assets: Asset[], email?: string) =>
  axiosApiInstance.post(
    'api/v1/support/create',
    buildSupportCreateFormData(text, assets, email),
    {
      headers: {'Content-Type': 'multipart/form-data'},
    },
  );

const deleteTicket = (id: number, email?: string) =>
  axiosApiInstance.delete(`api/v1/support/${id}`, {
    ...(email != null && email !== '' ? {data: {email}} : {}),
  });

const getTickets = (email?: string) =>
  axiosApiInstance.post('api/v1/support/my', {
    ...(email != null && email !== '' ? {email} : {}),
  });

const uploadImage = (asset: Asset) => {
  const formData = new FormData();
  formData.append('image', {
    name: asset.fileName,
    type: asset.type,
    uri: asset.uri,
  });
  return axiosApiInstance.post<{success: boolean; imageUrl: string}>(
    `upload/image`,
    formData,
    {
      headers: {'Content-Type': 'multipart/form-data'},
      onUploadProgress: function (progressEvent) {
        const total = progressEvent.total ?? progressEvent.loaded ?? 1;
        let percentCompleted = Math.round((progressEvent.loaded * 100) / total);
        console.log('percentCompleted', percentCompleted);
      },
    },
  );
};

export {
  createTicket,
  deleteTicket,
  deleteUserAddresses,
  deleteUserPayments,
  deleteUserProfile,
  downloadGiftCard,
  getGiftCards,
  getTickets,
  getUserAddresses,
  getUserHistory,
  getUserNotifications,
  getUserProfile,
  patchUserAddress,
  patchUserNotificationSettings,
  patchUserProfilePersonal,
  postUserAddresses,
  postUserFcmToken,
  postUserLanguage,
  purchaseGiftCard,
  uploadImage,
};
