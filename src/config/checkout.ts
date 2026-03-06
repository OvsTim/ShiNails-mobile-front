import type {CheckoutConfiguration} from '@checkout.com/checkout-react-native-components';
import {env} from 'utils/enviroment';

const checkoutConfigs: Partial<Record<string, CheckoutConfiguration>> = {
  dev: {
    publicKey: 'pk_sbox_hziysyprf6yvrukrqdnykg43km2',
    environment: 'sandbox',
  },
};

export const checkoutConfig: CheckoutConfiguration | null =
  checkoutConfigs[env] ?? null;
