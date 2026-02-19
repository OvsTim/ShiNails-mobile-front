import {axiosApiInstance} from 'api/index.ts';
import {
  CategoryResponse,
  MainScreenResponse,
  MasterResponse,
  ServiceResponse,
} from 'api/types';

const getCategories = () =>
  axiosApiInstance.get<CategoryResponse>('catalog/categories');

const getMainDashboard = () =>
  axiosApiInstance.get<MainScreenResponse>('main/dashboard');

const getServiceByCategoryId = (categoryId?: number) =>
  axiosApiInstance.get<ServiceResponse>(
    categoryId ? `catalog/services/${categoryId}` : 'catalog/services',
  );

const getSpecialistsByServiceId = (serviceId: number) =>
  axiosApiInstance.get<CategoryResponse>(`catalog/specialists/${serviceId}`);

const getSpecialistsDetail = (id: number) =>
  axiosApiInstance.get<MasterResponse>(`catalog/specialist/${id}`);

const getServiceDetail = (id: number) =>
  axiosApiInstance.get<ServiceResponse>(`catalog/service/${id}`);

export {
  getCategories,
  getMainDashboard,
  getServiceByCategoryId,
  getServiceDetail,
  getSpecialistsByServiceId,
  getSpecialistsDetail,
};
