import {orderSpecialistLiteScheme} from 'scheme/main.ts';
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
  paymentMethods: z.preprocess(
    val => (val == null ? [] : val),
    z.array(paymentScheme),
  ),
  phoneNumber: z.string().nullable(),
  quizAnswers: z.preprocess(
    val => (val == null ? [] : val),
    z.array(z.object()),
  ),
  quizFinished: z.boolean(),
});

const orderHistoryScheme = z.object({
  date: z.string(),
  id: z.number(),
  services: z.array(
    z.object({
      duration: z.number(),
      id: z.number(),
      name: z.string(),
      price: z.string(),
    }),
  ),
  specialist: z.object({
    id: z.number(),
    name: z.string(),
    photoUrl: z.string(),
  }),
  specialists: z.array(orderSpecialistLiteScheme).optional(),
  status: z.enum([
    'scheduled',
    'completed',
    'cancelled',
    'in_progress',
    'no_show',
    'pending',
    'failed',
  ]),
  totalPrice: z.string(),
});

const giftCardScheme = z.object({
  balance: z.string().optional(),
  code: z.string(),
  expiresAt: z.string(),
  serviceId: z.number().optional().nullable(),
  serviceName: z.string().optional().nullable(),
  valueType: z.enum(['service', 'amount']),
});

const ticketScheme = z.object({
  address: z.string().nullable(),
  created_at: z.string(),
  email: z.string().nullable(),
  fullName: z.string(),
  giftCardId: z.number().nullable(),
  id: z.number(),
  images: z.array(z.string()),
  message: z.string(),
  phone: z.string().nullable(),
  status: z.enum(['new', 'in_progress', 'completed']),
  type: z.string(),
  userId: z.number(),
});

const notificationScheme = z.object({
  appointmentId: z.number().optional().nullable(),
  body: z.string(),
  id: z.string(),
  specialistId: z.number().optional().nullable(),
  title: z.string(),
  type: z.enum(['upcoming', 'review', 'promo']),
});

export {
  addressScheme,
  giftCardScheme,
  notificationScheme,
  orderHistoryScheme,
  paymentScheme,
  ticketScheme,
  userFullScheme,
};
