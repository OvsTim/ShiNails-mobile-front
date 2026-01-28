import type {TurboModule} from 'react-native';
import {TurboModuleRegistry} from 'react-native';

type ENV = 'dev' | 'stg' | 'prod';

export interface Spec extends TurboModule {
  getENV(): ENV;
  restart(): void;
}

export default TurboModuleRegistry.getEnforcing<Spec>('NativeRNConfig');
