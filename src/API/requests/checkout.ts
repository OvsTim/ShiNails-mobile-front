import {axiosApiInstance} from 'api/index.ts';

export type PaymentSession = {
  id: string;
  payment_session_secret: string;
};

/**
 * Request a Checkout.com payment session for booking flow.
 * Backend creates the session with amount/currency for the current booking context.
 */
const postBookingPaymentSession = (data: {
  serviceIds: number[];
  appointmentDates?: string[];
  appointmentDate?: string;
  specialistIds?: number[];
  giftCardCode?: string;
}) =>
  axiosApiInstance.post<PaymentSession>('booking/payment-session', data);

/**
 * Request a Checkout.com payment session for gift card purchase.
 * Backend creates the session with amount/currency for the gift card.
 */
const postGiftCardPaymentSession = (data: {
  amount?: number;
  serviceId?: number;
  valueType: 'amount' | 'service';
}) =>
  axiosApiInstance.post<PaymentSession>('gift-cards/payment-session', data);

export {postBookingPaymentSession, postGiftCardPaymentSession};
