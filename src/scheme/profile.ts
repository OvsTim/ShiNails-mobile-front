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

const orderHistoryScheme = z.object({
  date: z.string(),
  id: z.number(),
  services: z.array(z.string()),
  specialistName: z.string(),
  status: z.enum([
    'scheduled',
    'completed',
    'cancelled',
    'in_progress',
    'no_show',
  ]),
  totalPrice: z.string(),
});

const giftCardScheme = z.object({
  balance: z.string().optional(),
  code: z.string(),
  expiresAt: z.string(),
  serviceId: z.number().optional().nullable(),
  serviceName: z.string().optional().nullable(),
  valueType: z.enum([
    'service',
    'amount',
  ]),

});

export {addressScheme, orderHistoryScheme, paymentScheme, userFullScheme,giftCardScheme};
