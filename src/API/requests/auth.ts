import {
  RefreshRequest,
  RefreshResponse,
  SignInRequest,
  SignInResponse,
} from 'api/types';
import {AxiosResponse} from 'axios';

const signIn = async (_: SignInRequest) =>
  new Promise<AxiosResponse<SignInResponse>>(resolve =>
    setTimeout(() => {
      //@ts-ignore
      resolve({
        data: {
          access_token:
            'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNjc4ODg0MDAwLCJleHAiOjE2Nzg4ODc2MDB9.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c',
          refresh_token:
            'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNjc4ODg0MDAwLCJleHAiOjE2Nzg4ODc2MDB9.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c',
        },
      });
    }, 4000),
  );

const refresh = async (_: RefreshRequest) =>
  new Promise<AxiosResponse<RefreshResponse>>((__, reject) =>
    setTimeout(() => {
      reject('Failed to refresh');
    }, 4000),
  );

const signOut = async () =>
  new Promise<void>(resolve => setTimeout(resolve, 1000));

export {refresh, signIn, signOut};
