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

const getServiceByCategoryId = (
  categoryId?: number,
  specialistIds?: number[],
) => {
  const params =
    specialistIds != null && specialistIds.length > 0
      ? {
          // Backend expects comma-separated list like `specialistId=20,8`
          specialistId: specialistIds.join(','),
        }
      : undefined;

  return axiosApiInstance.get<ServiceResponse>(
    categoryId ? `catalog/services/${categoryId}` : 'catalog/services',
    params != null ? {params} : undefined,
  );
};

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
