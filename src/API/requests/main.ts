import {axiosApiInstance} from 'api/index.ts';
import {
  CategoryResponse,
  MainScreenResponse,
  MasterResponse,
  ServiceResponse,
} from 'api/types';

const getCategories = () =>
  axiosApiInstance.get<CategoryResponse>('api/v1/services/categories');

const getMainDashboard = () =>
  axiosApiInstance.get<MainScreenResponse>('api/v1/dashboard');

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

  return axiosApiInstance.get<ServiceResponse>('api/v1/services', {
    params: {
      ...(categoryId != null ? {categoryId} : {}),
      ...(params ?? {}),
    },
  });
};

const getSpecialistsByServiceId = (serviceId: number) =>
  axiosApiInstance.get<CategoryResponse>(`catalog/specialists/${serviceId}`);

const getSpecialistsDetail = (id: number) =>
  axiosApiInstance.get<MasterResponse>(`api/v1/masters/${id}`);

const getMastersByCategory = (categoryId: number) =>
  axiosApiInstance.get(`api/v1/masters/category/${categoryId}`);

const getServiceDetail = (id: number) =>
  axiosApiInstance.get<ServiceResponse>(`api/v1/services/detail/${id}`);

export {
  getCategories,
  getMainDashboard,
  getMastersByCategory,
  getServiceByCategoryId,
  getServiceDetail,
  getSpecialistsByServiceId,
  getSpecialistsDetail,
};
