import {z} from 'zod';

const addressScheme = z.object({
  addressLine: z.string(),
  coords: z.object({
    lat: z.number(),
    lng: z.number(),
  }),
  id: z.number(),
  isDefault: z.boolean(),
  title: z.string(),
});

const paymentScheme = z.object({
  id: z.number(),
  isDefault: z.boolean(),
  lastFour: z.string(),
  providerToken: z.string(),
  type: z.string(),
});

const userFullScheme = z.object({
  addresses: z.array(addressScheme),
  authProvider: z.string(),
  email: z.string().nullable(),
  id: z.number(),
  name: z.string(),
  notifyOrders: z.boolean(),
  notifyPromos: z.boolean(),
  notifyReminders: z.boolean(),
  paymentMethods: z.array(paymentScheme),
  phoneNumber: z.string().nullable(),
  quizAnswers: z.array(z.object()),
  quizFinished: z.boolean(),
});

export {addressScheme, paymentScheme,userFullScheme};
