import {useRef, useState} from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import type {RootStackParamList} from 'navigation/paramList';
import store, {useAppDispatch} from 'appRedux';
import {getUserProfileRequest, postUserPaymentsRequest} from 'appRedux/thunks';
import {
  setBookingPaymentSelection,
  setGiftCardPaymentSelection,
  setPurchaseGiftCardDraft,
} from 'appRedux/UserDataSlice';
import {Button, Text} from 'common/components';
import {useTranslation} from 'react-i18next';
import {StyleSheet, useUnistyles} from 'react-native-unistyles';
import {checkoutConfig} from '../../../config/checkout';

const TOKENIZE_URL = 'https://api.sandbox.checkout.com/tokens';

type TokenizeResponse = {
  type: string;
  token: string;
  last4: string;
  scheme?: string;
  error_codes?: string[];
};

const formatCardNumber = (raw: string) => {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(.{4})/g, '$1 ').trim();
};

const formatExpiry = (raw: string) => {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length > 2) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }

  return digits;
};

type Route = RouteProp<RootStackParamList, 'AddPaymentMethod'>;

const last4Digits = (value: string) => String(value).replace(/\D/g, '').slice(-4);

function coercePaymentId(value: unknown): number | undefined {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const n = parseInt(value, 10);
    if (Number.isFinite(n)) return n;
  }

  return undefined;
}

function tryPaymentIdFromPostPayload(payload: unknown): number | undefined {
  if (!payload || typeof payload !== 'object') return undefined;
  const o = payload as Record<string, unknown>;
  const top = coercePaymentId(o.id);
  if (top != null) return top;
  const data = o.data;
  if (data && typeof data === 'object' && data !== null) {
    return coercePaymentId((data as {id?: unknown}).id);
  }

  return undefined;
}

function resolveSavedPaymentMethodId(
  paymentList: Array<{id: number; lastFour: string}>,
  tokenLast4: string,
  postPayload: unknown,
): number | undefined {
  const postId = tryPaymentIdFromPostPayload(postPayload);
  if (postId != null && paymentList.some(p => p.id === postId)) {
    return postId;
  }

  const target = last4Digits(tokenLast4);
  const matches = paymentList.filter(p => last4Digits(p.lastFour) === target);
  if (matches.length === 0) return undefined;
  return Math.max(...matches.map(m => m.id));
}

const AddPaymentMethod = () => {
  const {t} = useTranslation(['addPaymentMethod']);
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const route = useRoute<Route>();
  const fromConfirmOrder = route.params?.fromConfirmOrder === true;
  const fromPurchaseGiftCard = route.params?.fromPurchaseGiftCard === true;
  const fromPaymentMethods = route.params?.fromPaymentMethods === true;

  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const expiryRef = useRef<TextInput>(null);
  const cvvRef = useRef<TextInput>(null);
  const {theme} = useUnistyles();

  const config = checkoutConfig;

  if (!config) {
    return (
      <View style={styles.unavailable}>
        <Text font={'I14'} color={'brownGrey'} style={styles.unavailableText}>
          {t('addPaymentMethod:unavailable')}
        </Text>
      </View>
    );
  }

  const handleSave = async () => {
    setError(null);

    const rawNumber = cardNumber.replace(/\s/g, '');
    if (rawNumber.length < 13) {
      setError(t('addPaymentMethod:invalidCard'));
      return;
    }

    const expiryParts = expiry.split('/');
    if (
      expiryParts.length !== 2 ||
      expiryParts[0].length !== 2 ||
      expiryParts[1].length !== 2
    ) {
      setError(t('addPaymentMethod:invalidExpiry'));
      return;
    }

    if (cvv.length < 3) {
      setError(t('addPaymentMethod:invalidCvv'));
      return;
    }

    const expiryMonth = parseInt(expiryParts[0], 10);
    const expiryYear = parseInt(`20${expiryParts[1]}`, 10);

    setLoading(true);
    try {
      const tokenRes = await fetch(TOKENIZE_URL, {
        body: JSON.stringify({
          cvv,
          expiry_month: expiryMonth,
          expiry_year: expiryYear,
          number: rawNumber,
          type: 'card',
        }),
        headers: {
          Authorization: `Bearer ${config.publicKey}`,
          'Content-Type': 'application/json',
        },
        method: 'POST',
      });

      const tokenData: TokenizeResponse = await tokenRes.json();

      if (!tokenRes.ok) {
        throw new Error(
          tokenData.error_codes?.join(', ') ??
            t('addPaymentMethod:tokenizeError'),
        );
      }

      const postPayload = await dispatch(
        postUserPaymentsRequest({
          isDefault: false,
          lastFour: tokenData.last4,
          providerToken: tokenData.token,
          type: tokenData.scheme ?? 'card',
        }),
      ).unwrap();

      const profile = await dispatch(getUserProfileRequest()).unwrap();
      const paymentList = profile.user.paymentMethods ?? [];
      const savedId = resolveSavedPaymentMethodId(
        paymentList,
        tokenData.last4,
        postPayload,
      );

      if (fromConfirmOrder) {
        if (savedId != null) {
          dispatch(
            setBookingPaymentSelection({
              savedPaymentMethodId: savedId,
              selectedPaymentLast4: null,
              selectedPaymentToken: null,
              selectedPlatformPay: false,
            }),
          );
        } else {
          dispatch(
            setBookingPaymentSelection({
              savedPaymentMethodId: null,
              selectedPaymentLast4: tokenData.last4 ?? null,
              selectedPaymentToken: tokenData.token,
              selectedPlatformPay: false,
            }),
          );
        }

        navigation.navigate('ConfirmOrder');

        return;
      }

      if (fromPurchaseGiftCard) {
        const d = store.getState().data.purchaseGiftCardDraft;
        dispatch(
          setPurchaseGiftCardDraft({
            amount: d?.amount ?? '',
            cardVariant: d?.cardVariant ?? 'digital',
            contactName: d?.contactName ?? '',
            contactPhone: d?.contactPhone ?? '',
            giftType: d?.giftType ?? 'byAmount',
            recipientEmail: d?.recipientEmail ?? '',
            selectedService: d?.selectedService ?? null,
          }),
        );
        if (savedId != null) {
          dispatch(
            setGiftCardPaymentSelection({
              savedPaymentMethodId: savedId,
              selectedPaymentLast4: null,
              selectedPaymentToken: null,
              selectedPlatformPay: false,
            }),
          );
        } else {
          dispatch(
            setGiftCardPaymentSelection({
              savedPaymentMethodId: null,
              selectedPaymentLast4: tokenData.last4 ?? null,
              selectedPaymentToken: tokenData.token,
              selectedPlatformPay: false,
            }),
          );
        }

        navigation.navigate('PurchaseGiftCard');

        return;
      }

      if (fromPaymentMethods && savedId != null) {
        navigation.navigate('PaymentMethods', {
          highlightPaymentMethodId: savedId,
        });
        return;
      }

      navigation.goBack();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : t('addPaymentMethod:saveError');
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={styles.root}
        keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <TextInput
            style={styles.input}
            value={cardNumber}
            onChangeText={v => setCardNumber(formatCardNumber(v))}
            keyboardType="number-pad"
            placeholder={t('addPaymentMethod:cardNumber')}
            placeholderTextColor={theme.text.placeholderBrownGray}
            returnKeyType="next"
            maxLength={19}
            onSubmitEditing={() => expiryRef.current?.focus()}
          />

          <View style={styles.row}>
            <TextInput
              ref={expiryRef}
              style={[styles.input, styles.flex]}
              value={expiry}
              onChangeText={v => setExpiry(formatExpiry(v))}
              keyboardType="number-pad"
              placeholder={t('addPaymentMethod:expiryPlaceholder')}
              placeholderTextColor={theme.text.placeholderBrownGray}
              returnKeyType="next"
              maxLength={5}
              onSubmitEditing={() => cvvRef.current?.focus()}
            />
            <TextInput
              ref={cvvRef}
              style={[styles.input, styles.flex]}
              value={cvv}
              onChangeText={v => setCvv(v.replace(/\D/g, '').slice(0, 4))}
              keyboardType="number-pad"
              placeholder="CVV"
              placeholderTextColor={theme.text.placeholderBrownGray}
              returnKeyType="done"
              maxLength={4}
              secureTextEntry
              onSubmitEditing={handleSave}
            />
          </View>
        </View>

        {error ? (
          <Text font={'I12'} color={'red'} style={styles.error}>
            {error}
          </Text>
        ) : null}

        <Button
          text={
            loading ? t('addPaymentMethod:saving') : t('addPaymentMethod:save')
          }
          onPress={handleSave}
          style={styles.button}
          containerStyle={styles.buttonContainer}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default AddPaymentMethod;

const styles = StyleSheet.create((theme, rt) => ({
  button: {
    marginTop: 16,
  },
  buttonContainer: {
    borderRadius: 500,
  },
  card: {
    backgroundColor: theme.background.white,
    borderRadius: 20,
    gap: 10,
    padding: 16,
  },
  error: {
    marginTop: 8,
    textAlign: 'center',
  },
  flex: {
    flex: 1,
  },
  input: {
    backgroundColor: theme.background.bg,
    borderRadius: 500,
    color: theme.text.black,
    fontFamily: 'Involve-Medium',
    fontSize: 14,
    height: 52,
    paddingHorizontal: 20,
    paddingVertical: 0,
  },
  root: {
    backgroundColor: theme.background.bg,
    flexGrow: 1,
    padding: 16,
    paddingBottom: rt.insets.bottom + 24,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  unavailable: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: 32,
  },
  unavailableText: {
    textAlign: 'center',
  },
}));
