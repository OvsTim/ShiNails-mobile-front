import axios, {AxiosError, AxiosResponse} from 'axios';
import {base_url} from 'utils/enviroment.ts';
import setupInterceptors from 'api/interceptor.ts';

export const axiosApiInstance = axios.create({
  baseURL: base_url,
  timeout: 10_000,
});

export const isAppDebuggerEnabled = false;
setupInterceptors();
// axiosApiInstance.interceptors.request.use(
//   // async function (config: AxiosRequestConfig) {
//   //   const access_token = await AsyncStorage.getItem('@access_token');
//   //
//   //   config.headers = {
//   //     ...config.headers,
//   //     Authorization: access_token ? access_token : '',
//   //     Accept: 'application/json',
//   //     'Content-Type': config.headers?.['Content-Type']
//   //       ? config.headers['Content-Type']
//   //       : 'application/json',
//   //   };
//   //   return config;
//   // },
//   // (error: AxiosError): Promise<AxiosError> => {
//   //   console.error(`[request error] [${JSON.stringify(error)}]`);
//   //   return Promise.reject(error);
//   // },
//   function (config) {
//     // config.headers['X-RapidAPI-Key'] =
//     //   '4b3d50217bmsh5fd912f66f1e90fp112a84jsnd0835779ceda';
//     // config.headers['X-RapidAPI-Host'] = 'airports-by-api-ninjas.p.rapidapi.com';
//     return config;
//   },
//   function (error) {
//     return Promise.reject(error);
//   },
// );
//
// axiosApiInstance.interceptors.response.use(
//   (response: AxiosResponse): AxiosResponse => {
//     console.log('response', response);
//
//     return response;
//   },
//   async function (error: AxiosError) {
//     console.log('error', JSON.stringify(error));
//
//     if (error && error.response && error.response.status === 401) {
//       //todo обработать выход/удаление токена при его потухании
//       // store.dispatch(reset());
//       // delete axiosApiInstance.defaults.headers.common.Authorization;
//       // await AsyncStorage.removeItem('@access_token');
//     }
//
//     return Promise.reject(error);
//   },
// );
