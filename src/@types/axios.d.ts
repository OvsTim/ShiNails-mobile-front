import 'axios';
import {CustomRequestFlags} from 'api/apiClient/types';

declare module 'axios' {
  export interface AxiosRequestConfig extends CustomRequestFlags {
    isUnauthorized?: boolean;
    isRefresh?: boolean;
    isLogout?: boolean;
  }
}
