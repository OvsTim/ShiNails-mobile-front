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

type GetServicesParams = {
  categoryId?: number;
  lang?: 'ar' | 'en';
  page?: number;
};

const getServiceByCategoryId = ({categoryId, lang, page}: GetServicesParams) => {
  return axiosApiInstance.get<ServiceResponse>('api/v1/services', {
    params: {
      ...(categoryId != null ? {categoryId} : {}),
      ...(lang != null ? {lang} : {}),
      ...(page != null ? {page} : {}),
    },
  });
};

const getSpecialistsByServiceId = (serviceId: number) =>
  axiosApiInstance.get<CategoryResponse>(`catalog/specialists/${serviceId}`);

const getSpecialistsDetail = (id: number) =>
  axiosApiInstance.get<MasterResponse>(`api/v1/masters/${id}`);

type GetMastersByCategoryParams = {
  categoryId: number;
  limit?: number;
  page?: number;
};

const getMastersByCategory = ({
  categoryId,
  limit,
  page,
}: GetMastersByCategoryParams) =>
  axiosApiInstance.get(`api/v1/masters/category/${categoryId}`, {
    params: {
      ...(limit != null ? {limit} : {}),
      ...(page != null ? {page} : {}),
    },
  });

const getServiceDetail = (id: number) =>
  axiosApiInstance.get<ServiceResponse>(`api/v1/services/detail/${id}`);

const getMasterReviews = (masterId: number) =>
  axiosApiInstance.get(`api/v1/reviews/master/${masterId}`);

const getServiceReviews = (serviceId: number) =>
  axiosApiInstance.get(`api/v1/reviews/service/${serviceId}`);

export {
  getCategories,
  getMainDashboard,
  getMasterReviews,
  getMastersByCategory,
  getServiceByCategoryId,
  getServiceDetail,
  getServiceReviews,
  getSpecialistsByServiceId,
  getSpecialistsDetail,
};
