import {axiosApiInstance} from 'api/index.ts';
import {
  AddAddressBody,
  AddPaymentScheme,
  FullUserResponse,
  HistoryResponse,
  NotificationsResponse,
} from 'api/types';
import ReactNativeBlobUtil from 'react-native-blob-util';
import {Asset} from 'react-native-image-picker';
import {base_url} from 'utils/enviroment.ts';

const getUserProfile = () =>
  axiosApiInstance.get<FullUserResponse>('user/profile');

const postUserAddresses = (data: AddAddressBody) =>
  axiosApiInstance.post('user/addresses', data);

const deleteUserAddresses = (id: number) =>
  axiosApiInstance.delete(`user/addresses/${id}`);

const postUserPayments = (data: AddPaymentScheme) =>
  axiosApiInstance.post('user/payments', data);

const deleteUserPayments = (id: number) =>
  axiosApiInstance.delete(`user/payments/${id}`);

const getUserHistory = () =>
  axiosApiInstance.get<HistoryResponse>('user/history');

const getUserNotifications = () =>
  axiosApiInstance.get<NotificationsResponse>('user/notifications');

const deleteUserProfile = () =>
  axiosApiInstance.delete('user/account', {isLogout: true});

const postUserFcmToken = (token: string) =>
  axiosApiInstance.post('user/fcm-token', {token});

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
  savedPaymentMethodId?: number;
  }) =>
  axiosApiInstance.post<
    {data?: {code: string; id: number}; redirectUrl?: string; confirmationUrl?: string}
  >('gift-cards/purchase', data);

const downloadGiftCard = (id: number, authToken: string) =>
  ReactNativeBlobUtil.config({fileCache: true, appendExt: 'pdf'}).fetch(
    'GET',
    `${base_url}gift-cards/download/${id}`,
    {Accept: '*/*', Authorization: `Bearer ${authToken}`},
  );

const getGiftCards = () => axiosApiInstance.get(`gift-cards/my`);

const postVerifyGiftCard = (code: string) =>
  axiosApiInstance.post(`gift-cards/verify`, {code});

const createTicket = (message: string, images: string[], email?: string) =>
  axiosApiInstance.post(`support/create`, {
    images,
    message,
    ...(email ? {email} : {}),
  });

const deleteTicket = (id: number) => axiosApiInstance.delete(`support/${id}`);

const getTickets = () => axiosApiInstance.get('support/my');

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
        let percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent?.total,
        );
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
  postUserAddresses,
  postUserFcmToken,
  postUserPayments,
  postVerifyGiftCard,
  purchaseGiftCard,
  uploadImage,
};
