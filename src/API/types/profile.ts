import {createResponseSchema} from 'scheme/main.ts';
import {
  addressScheme,
  giftCardScheme,
  notificationScheme,
  orderHistoryScheme,
  paymentScheme,
  ticketScheme,
  userFullScheme,
} from 'scheme/profile.ts';
import {z} from 'zod';

const fullUserResponseScheme = createResponseSchema({
  user: userFullScheme,
});

const historyResponseScheme = createResponseSchema({
  history: z.array(orderHistoryScheme),
});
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

const addPaymentScheme = z.object({
  isDefault: z.boolean(),
  lastFour: z.string(),
  providerToken: z.string(),
  type: z.string(),
});

const ticketResponseScheme = createResponseSchema({
  tickets: z.array(ticketScheme),
});

const notificationsResponseScheme = createResponseSchema({
  notifications: z.array(notificationScheme),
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
type AddPaymentScheme = z.infer<typeof addPaymentScheme>;

export type {
  AddAddressBody,
  AddPaymentScheme,
  Address,
  FullUserResponse,
  GiftCard,
  HistoryOrder,
  HistoryResponse,
  NotificationType,
  NotificationsResponse,
  Payment,
  Ticket,
};

export {
  fullUserResponseScheme,
  giftCardResponseScheme,
  giftCardsResponseScheme,
  historyResponseScheme,
  notificationsResponseScheme,
  ticketResponseScheme,
};
