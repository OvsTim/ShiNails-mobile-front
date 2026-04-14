import {createResponseSchema} from 'scheme/main.ts';
import {
  addressScheme,
  giftCardScheme,
  notificationScheme,
  orderHistoryScheme,
  paymentScheme,
  supportRequestItemApiScheme,
  ticketScheme,
  userNotificationSettingsApiScheme,
  userPersonalApiScheme,
  userFullScheme,
} from 'scheme/profile.ts';
import {z} from 'zod';

const fullUserResponseScheme = z.object({
  success: z.boolean(),
  user: userFullScheme,
});

const historyResponseScheme = z
  .object({
    data: z.array(orderHistoryScheme),
    success: z.boolean(),
  })
  .transform(payload => ({
    history: payload.data,
    success: payload.success,
  }));
const giftCardsResponseScheme = createResponseSchema({
  cards: z.array(giftCardScheme),
});
const giftCardResponseScheme = createResponseSchema({
  card: giftCardScheme,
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

const ticketResponseScheme = z
  .object({
    data: z.array(supportRequestItemApiScheme),
    message: z.string().optional(),
    success: z.boolean(),
  })
  .transform(payload => ({
    success: payload.success,
    tickets: payload.data.map(item =>
      ticketScheme.parse({
        createdAt: item.date,
        id: item.id,
        message: item.text,
        status: item.status === 'resolved' ? 'completed' : 'in_progress',
      }),
    ),
  }));

const notificationsResponseScheme = z
  .object({
    data: z.array(notificationScheme),
    success: z.boolean(),
  })
  .transform(payload => ({
    notifications: payload.data,
    success: payload.success,
  }));

const userProfilePersonalResponseScheme = z.object({
  data: userPersonalApiScheme,
  success: z.boolean(),
});

const userNotificationSettingsResponseScheme = z.object({
  data: userNotificationSettingsApiScheme,
  success: z.boolean(),
});

type FullUserResponse = z.infer<typeof fullUserResponseScheme>;
type HistoryResponse = z.infer<typeof historyResponseScheme>;
type NotificationsResponse = z.infer<typeof notificationsResponseScheme>;
type HistoryOrder = z.infer<typeof orderHistoryScheme>;
type Address = z.infer<typeof addressScheme>;
type Payment = z.infer<typeof paymentScheme>;
type GiftCard = z.infer<typeof giftCardScheme>;
type NotificationType = z.infer<typeof notificationScheme>;
type Ticket = z.infer<typeof ticketScheme>;
type AddAddressBody = z.infer<typeof addAddressBodyScheme>;
type UserPersonal = z.infer<typeof userPersonalApiScheme>;
type UserNotificationSettings = z.infer<
  typeof userNotificationSettingsApiScheme
>;

export type {
  AddAddressBody,
  Address,
  FullUserResponse,
  GiftCard,
  HistoryOrder,
  HistoryResponse,
  NotificationsResponse,
  NotificationType,
  Payment,
  Ticket,
  UserNotificationSettings,
  UserPersonal,
};

export {
  fullUserResponseScheme,
  giftCardResponseScheme,
  giftCardsResponseScheme,
  historyResponseScheme,
  notificationsResponseScheme,
  ticketResponseScheme,
  userNotificationSettingsResponseScheme,
  userProfilePersonalResponseScheme,
};
