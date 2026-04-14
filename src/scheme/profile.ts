import {orderSpecialistLiteScheme} from 'scheme/main.ts';
import {z} from 'zod';

const userAddressApiScheme = z.object({
  id: z.number(),
  name: z.string(),
  lat: z.number(),
  lng: z.number(),
});

const addressScheme = userAddressApiScheme.transform(address => ({
  addressLine: address.name,
  coords: {
    lat: address.lat,
    lng: address.lng,
  },
  id: address.id,
  isDefault: false,
  title: address.name,
}));

const userPaymentMethodApiScheme = z.object({
  id: z.number(),
  last_four: z.string().nullable().optional(),
  name: z.string().nullable().optional(),
});

const paymentScheme = userPaymentMethodApiScheme.transform(payment => ({
  id: payment.id,
  isDefault: false,
  lastFour: payment.last_four ?? '',
  providerToken: '',
  type: payment.name ?? 'Card',
}));

const userPersonalApiScheme = z.object({
  email: z.string().nullable().optional(),
  name: z.string().nullable().optional(),
  phone: z.string().nullable().optional(),
});

const userNotificationSettingsApiScheme = z.object({
  orders: z.boolean().optional().default(false),
  promos: z.boolean().optional().default(false),
  reminders: z.boolean().optional().default(false),
});

const userFullScheme = z.object({
  addresses: z.array(addressScheme),
  authProvider: z.string().default('email'),
  email: z.string().nullable().optional(),
  id: z.number().optional(),
  name: z.string().nullable().optional(),
  notifyOrders: z.boolean().default(false),
  notifyPromos: z.boolean().default(false),
  notifyReminders: z.boolean().default(false),
  paymentMethods: z.array(paymentScheme).default([]),
  phoneNumber: z.string().nullable().optional(),
  quizAnswers: z.preprocess(
    val => (val == null ? [] : val),
    z.array(z.object()),
  ),
  quizFinished: z.boolean().nullable().default(null),
});

const visitHistoryItemApiScheme = z.object({
  canCancel: z.boolean().optional().default(false),
  date: z.string(),
  duration: z.number().optional().default(0),
  id: z.number(),
  price: z.union([z.number(), z.string()]).optional().default(0),
  services: z.array(z.string()).default([]),
  status: z.string(),
});

const historyServiceScheme = z.object({
  duration: z.number(),
  id: z.number().optional(),
  name: z.string(),
  price: z.string(),
});

const historySpecialistScheme = z
  .object({
    id: z.number(),
    name: z.string(),
    photoUrl: z.string(),
  })
  .optional();

const orderHistoryScheme = visitHistoryItemApiScheme.transform(item => ({
  date: item.date,
  specialist: undefined as z.infer<typeof historySpecialistScheme>,
  services: item.services.map(name => ({
    duration: item.duration,
    id: undefined,
    name,
    price: String(item.price),
  })),
  id: item.id,
  specialists: undefined as z.infer<typeof orderSpecialistLiteScheme>[] | undefined,
  status: z
    .enum([
      'scheduled',
      'completed',
      'cancelled',
      'in_progress',
      'no_show',
      'pending',
      'failed',
    ])
    .catch('scheduled')
    .parse(item.status),
  totalPrice: String(item.price),
}));

const giftCardScheme = z.object({
  balance: z.string().optional(),
  code: z.string(),
  expiresAt: z.string(),
  serviceId: z.number().optional().nullable(),
  serviceName: z.string().optional().nullable(),
  valueType: z.enum(['service', 'amount']),
});

/** Raw item from `POST /api/v1/support/my` (`data` array). */
const supportRequestItemApiScheme = z.object({
  date: z.string(),
  id: z.number(),
  status: z.enum(['sent', 'resolved']),
  text: z.string(),
});

/** Normalized support ticket for UI (maps API `sent` → `in_progress`, `resolved` → `completed`). */
const ticketScheme = z.object({
  createdAt: z.string(),
  id: z.number(),
  message: z.string(),
  status: z.enum(['new', 'in_progress', 'completed']),
});

const userNotificationItemApiScheme = z.object({
  createdAt: z.string().optional(),
  id: z.number(),
  text: z.string(),
  title: z.string(),
  type: z.enum(['promo', 'order', 'reminder']),
});

const notificationScheme = userNotificationItemApiScheme.transform(item => ({
  appointmentId: null,
  body: item.text,
  id: String(item.id),
  specialistId: null,
  title: item.title,
  type: item.type === 'promo' ? 'promo' : 'upcoming',
}));

export {
  addressScheme,
  giftCardScheme,
  notificationScheme,
  orderHistoryScheme,
  paymentScheme,
  supportRequestItemApiScheme,
  ticketScheme,
  userAddressApiScheme,
  userFullScheme,
  userNotificationItemApiScheme,
  userNotificationSettingsApiScheme,
  userPaymentMethodApiScheme,
  userPersonalApiScheme,
  visitHistoryItemApiScheme,
};
