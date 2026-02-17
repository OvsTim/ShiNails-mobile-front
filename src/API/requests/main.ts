import {axiosApiInstance} from 'api/index.ts';
import {CategoryResponse, MainScreenResponse, ServiceResponse} from 'api/types';

const getCategories = () =>
  axiosApiInstance.get<CategoryResponse>('catalog/categories');

const getMainDashboard = () =>
  axiosApiInstance.get<MainScreenResponse>('main/dashboard');

const getServiceByCategoryId = (categoryId: number) =>
  axiosApiInstance.get<ServiceResponse>(`catalog/services/${categoryId}`);

const getSpecialistsByServiceId = (serviceId: number) =>
  axiosApiInstance.get<CategoryResponse>(`catalog/specialists/${serviceId}`);

export {
  getCategories,
  getMainDashboard,
  getServiceByCategoryId,
  getSpecialistsByServiceId,
};
