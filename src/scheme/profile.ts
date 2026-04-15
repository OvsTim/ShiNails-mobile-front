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

/** Raw item from `GET /api/v1/user/profile/payment-methods` — OpenAPI `UserPaymentMethod`. */
const userPaymentMethodApiScheme = z.object({
  id: z.number(),
  last_four: z.string().nullable().optional(),
  name: z.string().nullable().optional(),
});

/** Normalized saved method for app state — same fields as API, `last_four` → camelCase. */
const paymentScheme = userPaymentMethodApiScheme.transform(payment => ({
  id: payment.id,
  lastFour: payment.last_four ?? null,
  name: payment.name ?? null,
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

const userNotificationItemBaseApiScheme = z.object({
  createdAt: z.string().optional(),
  date: z.string().nullable().optional(),
  duration: z.number().nullable().optional(),
  id: z.number(),
  price: z.number().nullable().optional(),
  services: z.array(z.string()).nullable().optional(),
  text: z.string(),
  title: z.string(),
});

/** `order` notifications must include `booking_id` (used for LeaveFeedback / repeat flows). */
const userNotificationOrderItemApiScheme =
  userNotificationItemBaseApiScheme.extend({
    booking_id: z.number(),
    type: z.literal('order'),
  });

const userNotificationReminderItemApiScheme =
  userNotificationItemBaseApiScheme.extend({
    booking_id: z.number().nullable().optional(),
    type: z.literal('reminder'),
  });

const userNotificationPromoItemApiScheme =
  userNotificationItemBaseApiScheme.extend({
    booking_id: z.number().nullable().optional(),
    type: z.literal('promo'),
  });

const userNotificationItemApiScheme = z.discriminatedUnion('type', [
  userNotificationOrderItemApiScheme,
  userNotificationReminderItemApiScheme,
  userNotificationPromoItemApiScheme,
]);

const notificationScheme = userNotificationItemApiScheme.transform(item => ({
  bookingId: item.type === 'order' ? item.booking_id : item.booking_id ?? null,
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
