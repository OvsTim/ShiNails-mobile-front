import type {CheckoutConfiguration} from '@checkout.com/checkout-react-native-components';
import {env} from 'utils/enviroment';

/** Apple Pay merchant identifier (hardcoded for now). */
const MERCHANT_IDENTIFIER = 'merchant.com.shinails.app';

const checkoutConfigs: Partial<Record<string, CheckoutConfiguration>> = {
  dev: {
    environment: 'sandbox',
    merchantIdentifier: MERCHANT_IDENTIFIER,
    publicKey: 'pk_sbox_hziysyprf6yvrukrqdnykg43km2',
  },
  prod: {
    environment: 'sandbox',
    merchantIdentifier: MERCHANT_IDENTIFIER,
    publicKey: 'pk_sbox_hziysyprf6yvrukrqdnykg43km2',
  },
};

export const checkoutConfig: CheckoutConfiguration | null =
  checkoutConfigs[env] ?? null;
