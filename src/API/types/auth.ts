import {
  refreshRequestScheme,
  refreshResponseScheme,
  signInRequestScheme,
  signInResponseScheme,
} from 'scheme/auth.ts';
import {z} from 'zod';

type SignInRequest = z.infer<typeof signInRequestScheme>;
type SignInResponse = z.infer<typeof signInResponseScheme>;

type RefreshRequest = z.infer<typeof refreshRequestScheme>;
type RefreshResponse = z.infer<typeof refreshResponseScheme>;

export type {RefreshRequest, RefreshResponse, SignInRequest, SignInResponse};
