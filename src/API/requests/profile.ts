import {axiosApiInstance} from 'api/index.ts';
import {
  AddAddressBody,
  AddPaymentScheme,
  FullUserResponse,
  HistoryResponse,
} from 'api/types';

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

const deleteUserProfile = () =>
  axiosApiInstance.delete('user/account', {isLogout: true});

export {
  deleteUserProfile,
  deleteUserAddresses,
  deleteUserPayments,
  getUserHistory,
  getUserProfile,
  postUserAddresses,
  postUserPayments,
};
