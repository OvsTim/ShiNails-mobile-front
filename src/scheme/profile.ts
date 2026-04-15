import {dashboardVisitScheme} from 'scheme/main.ts';
import {z} from 'zod';

const historyStatusScheme = z.enum([
  'scheduled',
  'completed',
  'cancelled',
  'canceled',
  'in_progress',
  'no_show',
  'pending',
  'failed',
]);

/** Same contract as `DashboardVisitItem` / OpenAPI `VisitHistoryItem`. */
const orderHistoryScheme = dashboardVisitScheme.transform(item => ({
  ...item,
  status: historyStatusScheme
    .catch('scheduled')
    .parse(item.status)
    .replace('canceled', 'cancelled'),
}));

const userAddressApiScheme = z.object({
  id: z.number(),
  lat: z.number(),
  lng: z.number(),
  name: z.string(),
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
});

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
  booking_id: z.number().nullable().optional(),
  createdAt: z.string().optional(),
  date: z.string().nullable().optional(),
  duration: z.number().nullable().optional(),
  id: z.number(),
  price: z.number().nullable().optional(),
  services: z.array(z.string()).nullable().optional(),
  text: z.string(),
  title: z.string(),
  type: z.enum(['promo', 'order', 'reminder']),
});

const notificationScheme = userNotificationItemApiScheme.transform(item => ({
  bookingId: item.booking_id ?? null,
  createdAt: item.createdAt ?? null,
  date: item.date ?? null,
  duration: item.duration ?? null,
  id: String(item.id),
  price: item.price ?? null,
  services: item.services ?? [],
  text: item.text,
  title: item.title,
  type: item.type,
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
};
