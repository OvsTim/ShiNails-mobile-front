import NativeRNConfig from '../../specs/NativeRNConfig';

/**
 * Restarts the app using the native env/config module.
 * - Android: full process restart (for RTL/locale changes).
 * - iOS: reloads the JS bundle.
 */
export function restartApp(): void {
  NativeRNConfig.restart();
}
