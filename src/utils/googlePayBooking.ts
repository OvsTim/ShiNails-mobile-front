import {PaymentRequest} from '@google/react-native-make-payment';
import type {BookingValidatePricing} from 'utils/applePayBooking';

const CURRENCY = 'KWD';
const COUNTRY = 'KW';
const GOOGLE_PAY_PMI = 'google_pay';

// TODO: replace with actual gateway config from backend/provider.
const GOOGLE_PAY_GATEWAY = 'myfatoorah';
const GOOGLE_PAY_GATEWAY_MERCHANT_ID = '7823-9398-6861';
const GOOGLE_PAY_MERCHANT_ID = '7823-9398-6861';
const GOOGLE_PAY_MERCHANT_NAME = 'ShiNails';

const formatMoneyValue = (value: string | number): string => {
  const n = Number(value);
  if (!Number.isFinite(n)) return String(value);
  return n.toFixed(2);
};

export const buildGooglePayPaymentData = (
  vr: BookingValidatePricing | null | undefined,
): Record<string, unknown> => {
  const remainingRaw = vr?.remainingToPay;
  if (remainingRaw == null || remainingRaw === '') {
    throw new Error('Google Pay requires remainingToPay from booking validate');
  }

  const totalPrice = formatMoneyValue(remainingRaw);

  return {
    allowedPaymentMethods: [
      {
        parameters: {
          allowedAuthMethods: ['PAN_ONLY', 'CRYPTOGRAM_3DS'],
          allowedCardNetworks: ['VISA', 'MASTERCARD'],
          billingAddressRequired: false,
        },
        tokenizationSpecification: {
          parameters: {
            gateway: GOOGLE_PAY_GATEWAY,
            gatewayMerchantId: GOOGLE_PAY_GATEWAY_MERCHANT_ID,
          },
          type: 'PAYMENT_GATEWAY',
        },
        type: 'CARD',
      },
    ],
    apiVersion: 2,
    apiVersionMinor: 0,
    merchantInfo: {
      merchantId: GOOGLE_PAY_MERCHANT_ID,
      merchantName: GOOGLE_PAY_MERCHANT_NAME,
      softwareInfo: {
        id: '',
        version: '',
      },
    },
    transactionInfo: {
      totalPrice,
      countryCode: COUNTRY,
      currencyCode: CURRENCY,
      totalPriceStatus: 'FINAL',
    },
  };
};

export const createBookingGooglePayPaymentRequest = (
  data: Record<string, unknown>,
): PaymentRequest =>
  new PaymentRequest(
    [
      {
        data,
        supportedMethods: GOOGLE_PAY_PMI,
      },
    ],
    {},
  );
