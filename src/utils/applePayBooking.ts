import {
  type PaymentDetailsInit,
  type PaymentMethodData,
  PaymentMethodNameEnum,
  PaymentRequest,
  SupportedNetworkEnum,
} from '@rnw-community/react-native-payments';
import i18n from 'utils/i18n';

export type BookingValidatePricing = {
  totalPrice?: string;
  remainingToPay?: string;
  transportationFee?: string;
  discountApplied?: string;
};

const CURRENCY = 'SAR';
const COUNTRY = 'SA';

export const APPLE_PAY_MERCHANT_ID = 'merchant.com.shinail.app';

const parseMoney = (
  value: string | number | null | undefined,
): number | null => {
  if (value == null) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

const formatMoneyValue = (value: string | number): string => {
  const n = Number(value);
  if (!Number.isFinite(n)) return String(value);
  return n.toFixed(2);
};

/**
 * Payment sheet line items aligned with ConfirmOrder `renderTotalAmount` so totals match `remainingToPay`.
 */
export const buildApplePayPaymentDetails = (
  vr: BookingValidatePricing | null | undefined,
  options: {
    localGiftDiscount: number;
    localServicesSubtotal: number;
    serviceCount: number;
  },
): PaymentDetailsInit => {
  const {localGiftDiscount, localServicesSubtotal, serviceCount} = options;

  const remainingRaw = vr?.remainingToPay;
  if (remainingRaw == null || remainingRaw === '') {
    throw new Error('Apple Pay requires remainingToPay from booking validate');
  }

  const totalValue = formatMoneyValue(remainingRaw);
  const remainingNum = parseMoney(remainingRaw) ?? 0;

  const useServerTotals =
    vr != null && (vr.totalPrice != null || vr.remainingToPay != null);

  let transportationFee: string | null = null;
  if (vr?.transportationFee != null && vr.transportationFee !== '') {
    transportationFee = formatMoneyValue(vr.transportationFee);
  } else if (useServerTotals && vr?.totalPrice != null) {
    const totalNum = parseMoney(vr.totalPrice);
    if (totalNum != null) {
      const inferred = totalNum - localServicesSubtotal;
      if (Number.isFinite(inferred) && inferred > 0) {
        transportationFee = inferred.toFixed(2);
      }
    }
  }

  const totalPriceNum = parseMoney(vr?.totalPrice);
  const transportNum =
    transportationFee != null ? parseMoney(transportationFee) : null;

  let servicesOnlyAmount: string;
  if (useServerTotals && totalPriceNum != null) {
    if (transportNum != null && transportNum > 0) {
      servicesOnlyAmount = Math.max(0, totalPriceNum - transportNum).toFixed(2);
    } else {
      servicesOnlyAmount = formatMoneyValue(vr!.totalPrice!);
    }
  } else {
    servicesOnlyAmount = localServicesSubtotal.toFixed(2);
  }

  const displayItems: NonNullable<PaymentDetailsInit['displayItems']> = [];

  if (transportationFee != null) {
    displayItems.push({
      amount: {currency: CURRENCY, value: transportationFee},
      label: i18n.t('confirmOrder:transportationFee'),
    });
  }

  displayItems.push({
    amount: {currency: CURRENCY, value: servicesOnlyAmount},
    label: `${i18n.t('confirmOrder:services')}: ${serviceCount}`,
  });

  const hasDiscount = useServerTotals
    ? Boolean(
        vr?.discountApplied != null &&
          vr.discountApplied !== '' &&
          Number.parseFloat(String(vr.discountApplied).replace(/^-/, '')) !== 0,
      )
    : localGiftDiscount > 0;

  if (hasDiscount) {
    const discountDisplayRaw =
      useServerTotals && vr?.discountApplied != null
        ? vr.discountApplied
        : String(localGiftDiscount);
    const discountDisplay = discountDisplayRaw.startsWith('-')
      ? discountDisplayRaw.slice(1)
      : discountDisplayRaw;
    const discVal = formatMoneyValue(discountDisplay);
    displayItems.push({
      amount: {currency: CURRENCY, value: `-${discVal}`},
      label: i18n.t('confirmOrder:giftCardDiscount'),
    });
  }

  let sum = 0;
  for (const it of displayItems) {
    sum += parseMoney(it.amount.value) ?? 0;
  }

  const aligned = Math.abs(sum - remainingNum) <= 0.02;

  if (!aligned) {
    return {
      displayItems: [
        {
          amount: {currency: CURRENCY, value: totalValue},
          label: i18n.t('confirmOrder:total'),
        },
      ],
      total: {
        amount: {currency: CURRENCY, value: totalValue},
        label: i18n.t('confirmOrder:payNow'),
      },
    };
  }

  return {
    displayItems,
    total: {
      amount: {currency: CURRENCY, value: totalValue},
      label: i18n.t('confirmOrder:payNow'),
    },
  };
};

export const createBookingApplePayPaymentRequest = (
  details: PaymentDetailsInit,
): PaymentRequest => {
  const methodData: PaymentMethodData[] = [
    {
      data: {
        countryCode: COUNTRY,
        currencyCode: CURRENCY,
        merchantIdentifier: APPLE_PAY_MERCHANT_ID,
        supportedNetworks: [
          SupportedNetworkEnum.Visa,
          SupportedNetworkEnum.Mastercard,
          SupportedNetworkEnum.Mada,
        ],
      },
      supportedMethods: PaymentMethodNameEnum.ApplePay,
    },
  ];
  return new PaymentRequest(methodData, details);
};
