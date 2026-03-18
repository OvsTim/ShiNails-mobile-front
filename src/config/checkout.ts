import type {CheckoutConfiguration} from '@checkout.com/checkout-react-native-components';
import {env} from 'utils/enviroment';

const checkoutConfigs: Partial<Record<string, CheckoutConfiguration>> = {
  dev: {
    environment: 'sandbox',
    publicKey: 'pk_sbox_hziysyprf6yvrukrqdnykg43km2',
  },
prod: {
    environment: 'sandbox',
    publicKey: 'pk_sbox_hziysyprf6yvrukrqdnykg43km2',
  },
};

export const checkoutConfig: CheckoutConfiguration | null =
  checkoutConfigs[env] ?? null;
