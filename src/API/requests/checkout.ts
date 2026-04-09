import {axiosApiInstance} from 'api/index.ts';

export type PaymentSession = {
  SessionId: string;
  CountryCode: string;
};

type PaymentSessionApiResponse =
  | PaymentSession
  | {
      success?: boolean;
      session?: PaymentSession;
    };

const extractPaymentSession = (
  payload: PaymentSessionApiResponse,
): PaymentSession => {
  const session =
    (payload as {session?: PaymentSession})?.session ??
    (payload as PaymentSession);
  if (
    session?.SessionId == null ||
    session.SessionId === '' ||
    session?.CountryCode == null ||
    session.CountryCode === ''
  ) {
    throw new Error('PAYMENT_SESSION_INVALID_RESPONSE');
  }

  return session;
};

const postPaymentSession = (data: {amount: number}) =>
  axiosApiInstance.post<PaymentSessionApiResponse>('payments/session', data);

export {extractPaymentSession, postPaymentSession};
