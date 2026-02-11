import {axiosApiInstance} from 'api/index.ts';
import {CategoryResponse, ServiceResponse} from 'api/types';

const getCategories = () =>
  axiosApiInstance.get<CategoryResponse>('catalog/categories');

const getServiceByCategoryId = (categoryId: number) =>
  axiosApiInstance.get<ServiceResponse>(`catalog/services/${categoryId}`);

const getSpecialistsByServiceId = (serviceId: number) =>
  axiosApiInstance.get<CategoryResponse>(`catalog/specialists/${serviceId}`);


export {getCategories,getServiceByCategoryId, getSpecialistsByServiceId};
