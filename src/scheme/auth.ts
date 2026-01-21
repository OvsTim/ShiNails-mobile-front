import {z} from 'zod';

const signInRequestScheme = z.object({
  login: z.string(),
  password: z.string(),
});

const signInResponseScheme = z.object({
  access_token: z.jwt(),
  refresh_token: z.jwt(),
});

const refreshRequestScheme = z.object({
  refresh_token: z.jwt(),
});

const refreshResponseScheme = signInResponseScheme;

export {
  refreshRequestScheme,
  refreshResponseScheme,
  signInRequestScheme,
  signInResponseScheme,
};
