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

const purchaseGiftCard = (data: {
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
}) =>
  axiosApiInstance.post<{
    data?: {code: string; id: number};
    redirectUrl?: string;
    confirmationUrl?: string;
  }>('gift-cards/purchase', data);

const downloadGiftCard = (id: number, authToken: string) =>
  ReactNativeBlobUtil.config({appendExt: 'pdf', fileCache: true}).fetch(
    'GET',
    `${base_url}gift-cards/download/${id}`,
    {Accept: '*/*', Authorization: `Bearer ${authToken}`},
  );

const getGiftCards = () => axiosApiInstance.get(`gift-cards/my`);

const postVerifyGiftCard = (code: string) =>
  axiosApiInstance.post(`gift-cards/verify`, {code});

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
  getUserHistory,
  getUserNotifications,
  getUserProfile,
  patchUserAddress,
  patchUserNotificationSettings,
  patchUserProfilePersonal,
  postUserAddresses,
  postUserFcmToken,
  postUserLanguage,
  postVerifyGiftCard,
  purchaseGiftCard,
  uploadImage,
};
