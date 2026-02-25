import {createResponseSchema} from 'scheme/main.ts';
import {
  addressScheme,
  orderHistoryScheme,
  paymentScheme,
  userFullScheme,
} from 'scheme/profile.ts';
import {z} from 'zod';

const fullUserResponseScheme = createResponseSchema({
  user: userFullScheme,
});

const historyResponseScheme = createResponseSchema({
  history: z.array(orderHistoryScheme),
});


const addAddressBodyScheme = z.object({
  addressLine: z.string(),
  coords: z.object({
    lat: z.number(),
    lng: z.number(),
  }),
  isDefault: z.boolean(),
  title: z.string(),
});

const addPaymentScheme = z.object({
  isDefault: z.boolean(),
  lastFour: z.string(),
  providerToken: z.string(),
  type: z.string(),
});

type FullUserResponse = z.infer<typeof fullUserResponseScheme>;
type HistoryResponse = z.infer<typeof historyResponseScheme>;
type HistoryOrder = z.infer<typeof orderHistoryScheme>;
type Address = z.infer<typeof addressScheme>;
type Payment = z.infer<typeof paymentScheme>;
type AddAddressBody = z.infer<typeof addAddressBodyScheme>;
type AddPaymentScheme = z.infer<typeof addPaymentScheme>;

export type {
  AddAddressBody,
  AddAddressBody,
  AddPaymentScheme,
  Address,
  FullUserResponse,
  Payment,
  HistoryResponse,
  HistoryOrder,
};

export {
  historyResponseScheme,

  fullUserResponseScheme,
}
