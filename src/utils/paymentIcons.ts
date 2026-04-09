const normalizeType = (value?: string | null) =>
  String(value ?? '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '');

/**
 * Maps our backend/tokenized card "type" values to `react-native-payment-icons` types.
 * If we can't recognize it, we fallback to the library's `generic` icon.
 */
export const getCardIconType = (type?: string | null): string => {
  const normalized = normalizeType(type);
  if (!normalized || normalized === 'card') return 'generic';

  if (normalized === 'visa') return 'visa';

  // Backend commonly returns `mastercard` or `master` for Mastercard.
  if (normalized === 'mastercard' || normalized === 'master') return 'master';

  // Backend commonly returns `amex` for American Express.
  if (
    normalized === 'amex' ||
    normalized === 'americanexpress' ||
    normalized === 'american-express'
  ) {
    return 'amex';
  }

  if (normalized === 'dinersclub' || normalized === 'diners-club')
    return 'diners';

  if (normalized === 'discover') return 'discover';
  if (normalized === 'jcb') return 'jcb';
  if (normalized === 'maestro') return 'maestro';
  if (normalized === 'elo') return 'elo';
  if (normalized === 'hiper') return 'hiper';
  if (normalized === 'hipercard') return 'hipercard';
  if (normalized === 'mir') return 'mir';
  if (normalized === 'unionpay') return 'unionpay';

  return 'generic';
};
