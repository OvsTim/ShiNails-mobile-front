import {ComponentProps, FC, useCallback, useEffect, useState} from 'react';
import {Platform, TouchableOpacity, View} from 'react-native';
import {
  CommonActions,
  useFocusEffect,
  useIsFocused,
  useNavigation,
  useRoute,
  RouteProp,
} from '@react-navigation/native';
import type {Service} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {getUserProfileRequest, purchaseGiftCardRequest} from 'appRedux/thunks';
import {
  clearPurchaseGiftCardDraft,
  setGiftCardPaymentSelection,
  setPurchaseGiftCardDraft,
  setSelectedServiceForGiftCard,
} from 'appRedux/UserDataSlice';
import {Button, Text, TextInput} from 'common/components';
import type {RootStackParamList} from 'navigation/paramList';
import {allServicesClearEditFlowParams} from 'navigation/paramList';
import {useTranslation} from 'react-i18next';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import {PaymentIcon} from 'react-native-payment-icons';
import {PaymentComplete} from '@rnw-community/react-native-payments';
import {StyleSheet} from 'react-native-unistyles';
import {
  buildApplePayPaymentDetails,
  createBookingApplePayPaymentRequest,
} from 'utils/applePayBooking';
import {
  buildGooglePayPaymentData,
  createBookingGooglePayPaymentRequest,
} from 'utils/googlePayBooking';
import {AppError} from 'utils/handler.tsx';
import i18n from 'utils/i18n';
import {getCardIconType} from 'utils/paymentIcons';
import ApplePayMark from '../../../assets/svg/ApplePay.tsx';
import GooglePayMark from '../../../assets/svg/GooglePay.tsx';
import Plus from '../../../assets/svg/Plus.tsx';
import RadioOff from '../../../assets/svg/RadioOff.tsx';
import RadioOn from '../../../assets/svg/RadioOn.tsx';

type CardVariant = 'physical' | 'digital';
type GiftType = 'byService' | 'byAmount';

const MIN_AMOUNT = 300;
const NEW_CARD_SELECTION = '__new_card__';
const APPLE_PAY_SELECTION = '__apple_pay__';
const GOOGLE_PAY_SELECTION = '__google_pay__';

type Route = RouteProp<RootStackParamList, 'PurchaseGiftCard'>;

const PurchaseGiftCard: FC = () => {
  const {t} = useTranslation(['purchaseGiftCard', 'confirmOrder']);
  const navigation = useNavigation();
  const route = useRoute<Route>();
  const params = route.params;
  const dispatch = useAppDispatch();
  const selectedServiceForGiftCard = useAppSelector(
    state => state.data.selectedServiceForGiftCard,
  );
  const payments = useAppSelector(state => state.data.payments ?? []);
  const draft = useAppSelector(state => state.data.purchaseGiftCardDraft);
  const giftPayment = useAppSelector(
    state => state.data.giftCardPaymentSelection,
  );
  const selectedProviderToken = giftPayment?.providerToken ?? null;
  const selectedPaymentToken = giftPayment?.selectedPaymentToken ?? null;
  const selectedPaymentLast4 = giftPayment?.selectedPaymentLast4 ?? null;

  const [cardVariant, setCardVariant] = useState<CardVariant>(
    () => params?.preselectedVariant ?? draft?.cardVariant ?? 'digital',
  );
  const [giftType, setGiftType] = useState<GiftType>(
    () => draft?.giftType ?? 'byAmount',
  );
  const [amount, setAmount] = useState(() => draft?.amount ?? '');
  const [recipientEmail, setRecipientEmail] = useState(
    () => draft?.recipientEmail ?? '',
  );
  const [contactPhone, setContactPhone] = useState(
    () => draft?.contactPhone ?? '',
  );
  const [selectedService, setSelectedService] = useState<Service | null>(
    () => draft?.selectedService ?? null,
  );

  const [amountError, setAmountError] = useState(false);
  const [emailError, setEmailError] = useState(false);
  const [contactPhoneError, setContactPhoneError] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [applePayCanPay, setApplePayCanPay] = useState(false);
  const [googlePayCanPay, setGooglePayCanPay] = useState(false);

  const isFocused = useIsFocused();
  const enteredAmount = parseInt(amount, 10);
  const fallbackTotal =
    giftType === 'byAmount'
      ? Number.isFinite(enteredAmount)
        ? enteredAmount
        : 0
      : Number(selectedService?.price ?? 0);

  useEffect(() => {
    if (Platform.OS !== 'ios') {
      setApplePayCanPay(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const details = buildApplePayPaymentDetails(
          {
            remainingToPay: String(Math.max(fallbackTotal, 0)),
            totalPrice: String(Math.max(fallbackTotal, 0)),
          },
          {
            localGiftDiscount: 0,
            localServicesSubtotal: Math.max(fallbackTotal, 0),
            serviceCount: 1,
          },
        );
        const pr = createBookingApplePayPaymentRequest(details);
        const ok = await pr.canMakePayment();
        if (!cancelled) setApplePayCanPay(Boolean(ok));
      } catch {
        if (!cancelled) setApplePayCanPay(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [fallbackTotal]);

  useEffect(() => {
    if (Platform.OS !== 'android') {
      setGooglePayCanPay(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const data = buildGooglePayPaymentData({
          remainingToPay: String(Math.max(fallbackTotal, 0)),
        });
        const pr = createBookingGooglePayPaymentRequest(data);
        const ok = await pr.canMakePayment();
        if (!cancelled) setGooglePayCanPay(Boolean(ok));
      } catch {
        if (!cancelled) setGooglePayCanPay(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fallbackTotal]);

  useFocusEffect(
    useCallback(() => {
      dispatch(getUserProfileRequest());

      if (selectedServiceForGiftCard) {
        setSelectedService(selectedServiceForGiftCard);
        dispatch(setSelectedServiceForGiftCard(null));
      }
    }, [dispatch, selectedServiceForGiftCard]),
  );

  useEffect(() => {
    if (!isFocused) return;
    dispatch(
      setPurchaseGiftCardDraft({
        amount,
        cardVariant,
        contactPhone,
        giftType,
        recipientEmail,
        selectedService,
      }),
    );
  }, [
    amount,
    cardVariant,
    contactPhone,
    dispatch,
    giftType,
    isFocused,
    recipientEmail,
    selectedService,
  ]);

  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', event => {
      const actionType = event.data.action.type;
      if (actionType === 'GO_BACK' || actionType === 'POP') {
        dispatch(clearPurchaseGiftCardDraft());
      }
    });

    return unsubscribe;
  }, [dispatch, navigation]);

  const onSelectNewCard = useCallback(() => {
    dispatch(
      setGiftCardPaymentSelection({
        providerToken: null,
        selectedPaymentLast4: null,
        selectedPaymentToken: NEW_CARD_SELECTION,
      }),
    );
    dispatch(
      setPurchaseGiftCardDraft({
        amount,
        cardVariant,
        contactPhone,
        giftType,
        recipientEmail,
        selectedService,
      }),
    );
  }, [
    amount,
    cardVariant,
    contactPhone,
    dispatch,
    giftType,
    recipientEmail,
    selectedService,
  ]);

  const validate = useCallback((): boolean => {
    let ok = true;
    setAmountError(false);
    setEmailError(false);
    setContactPhoneError(false);
    setPaymentError(null);

    if (giftType === 'byAmount') {
      const num = parseInt(amount, 10);
      if (!amount.trim() || isNaN(num) || num < MIN_AMOUNT) {
        setAmountError(true);
        ok = false;
      }
    } else if (giftType === 'byService' && !selectedService) {
      ok = false;
    }

    const emailTrim = recipientEmail.trim();
    if (!emailTrim) {
      setEmailError(true);
      ok = false;
    } else {
      const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRe.test(emailTrim)) {
        setEmailError(true);
        ok = false;
      }
    }

    if (cardVariant === 'physical' && !contactPhone.trim()) {
      setContactPhoneError(true);
      ok = false;
    }

    return ok;
  }, [
    amount,
    cardVariant,
    contactPhone,
    giftType,
    recipientEmail,
    selectedService,
  ]);

  const onPay = useCallback(async () => {
    if (!validate()) return;
    console.log(
      '[gift-card] pay pressed',
      JSON.stringify({
        amount,
        giftType,
        selectedPaymentToken,
        selectedProviderToken,
      }),
    );
    setSubmitError(null);
    setPaymentError(null);
    const isNewCardSelected = selectedPaymentToken === NEW_CARD_SELECTION;
    const isApplePaySelected = selectedPaymentToken === APPLE_PAY_SELECTION;
    const isGooglePaySelected = selectedPaymentToken === GOOGLE_PAY_SELECTION;
    if (
      !isNewCardSelected &&
      !isApplePaySelected &&
      !isGooglePaySelected &&
      selectedProviderToken == null
    ) {
      setPaymentError('confirmOrder:paymentSelectMethod');
      return;
    }

    const savedPaymentMethod = (() => {
      if (isNewCardSelected || selectedProviderToken == null) {
        return null;
      }
      const n = Number(selectedProviderToken);
      return Number.isFinite(n) ? n : null;
    })();

    setLoading(true);
    let walletToken: string | undefined;
    let paymentMethod: 'CARD' | 'GOOGLE_PAY' | 'APPLE_PAY' = 'CARD';
    if (isApplePaySelected) {
      paymentMethod = 'APPLE_PAY';
      try {
        const details = buildApplePayPaymentDetails(
          {
            remainingToPay: String(Math.max(fallbackTotal, 0)),
            totalPrice: String(Math.max(fallbackTotal, 0)),
          },
          {
            localGiftDiscount: 0,
            localServicesSubtotal: Math.max(fallbackTotal, 0),
            serviceCount: 1,
          },
        );
        const paymentRequest = createBookingApplePayPaymentRequest(details);
        const canPay = await paymentRequest.canMakePayment();
        if (!canPay) {
          setSubmitError(i18n.t('confirmOrder:applePayNotAvailable'));
          setLoading(false);
          return;
        }
        const paymentResponse = await paymentRequest.show();
        const pk = paymentResponse.details.applePayToken;
        if (pk == null) {
          await paymentResponse.complete(PaymentComplete.FAIL);
          setSubmitError(t('purchaseGiftCard:errorGeneric'));
          setLoading(false);
          return;
        }
        walletToken = JSON.stringify(pk);
        if (walletToken.trim() === '') {
          await paymentResponse.complete(PaymentComplete.FAIL);
          setSubmitError(t('purchaseGiftCard:errorGeneric'));
          setLoading(false);
          return;
        }
        await paymentResponse.complete(PaymentComplete.SUCCESS);
      } catch {
        setSubmitError(t('purchaseGiftCard:errorGeneric'));
        setLoading(false);
        return;
      }
    } else if (isGooglePaySelected) {
      paymentMethod = 'GOOGLE_PAY';
      try {
        const paymentData = buildGooglePayPaymentData({
          remainingToPay: String(Math.max(fallbackTotal, 0)),
        });
        const paymentRequest = createBookingGooglePayPaymentRequest(paymentData);
        const canPay = await paymentRequest.canMakePayment();
        if (!canPay) {
          setSubmitError(i18n.t('confirmOrder:googlePayNotAvailable'));
          setLoading(false);
          return;
        }
        const paymentResponse: unknown = await paymentRequest.show();
        if (paymentResponse == null) {
          setSubmitError(t('purchaseGiftCard:errorGeneric'));
          setLoading(false);
          return;
        }
        walletToken =
          typeof paymentResponse === 'string'
            ? paymentResponse
            : JSON.stringify(paymentResponse);
        if (walletToken.trim() === '') {
          setSubmitError(t('purchaseGiftCard:errorGeneric'));
          setLoading(false);
          return;
        }
      } catch {
        setSubmitError(t('purchaseGiftCard:errorGeneric'));
        setLoading(false);
        return;
      }
    }

    if ((isApplePaySelected || isGooglePaySelected) && !walletToken) {
      setSubmitError(t('purchaseGiftCard:errorGeneric'));
      setLoading(false);
      return;
    }

    const payload = {
      recipientEmail: recipientEmail.trim(),
      type: cardVariant,
      paymentMethod,
      ...(walletToken != null ? {walletToken} : {}),
      valueType: (giftType === 'byAmount' ? 'amount' : 'service') as
        | 'amount'
        | 'service',
      ...(giftType === 'byAmount' && {amount: parseInt(amount, 10)}),
      ...(giftType === 'byService' &&
        selectedService != null && {serviceId: selectedService.id}),
      ...(cardVariant === 'physical' && {
        contactPhone: contactPhone.trim(),
      }),
      ...(savedPaymentMethod != null ? {savedPaymentMethod} : {}),
    };
    try {
      console.log('[gift-card] purchase request', JSON.stringify(payload));
      const result = await dispatch(purchaseGiftCardRequest(payload)).unwrap();

      console.log('[gift-card] purchase response', JSON.stringify(result));

      const finishParams: RootStackParamList['PurchaseGiftCardFinish'] = {
        variant: cardVariant,
        ...(result.externalInvoiceId != null && result.externalInvoiceId !== ''
          ? {externalInvoiceId: result.externalInvoiceId}
          : {}),
        ...(result.giftCardId != null ? {giftCardId: result.giftCardId} : {}),
      };

      const paymentUrl =
        result.paymentURL != null &&
        typeof result.paymentURL === 'string' &&
        result.paymentURL !== ''
          ? result.paymentURL
          : result.redirectUrl != null &&
              typeof result.redirectUrl === 'string' &&
              result.redirectUrl !== ''
            ? result.redirectUrl
            : undefined;

      dispatch(clearPurchaseGiftCardDraft());
      if (paymentUrl) {
        navigation.navigate('PaymentConfirmationWebView', {
          giftFinishParams: finishParams,
          internalInvoiceId: result.internalInvoiceId,
          mode: 'giftCard',
          url: paymentUrl,
        });
      } else if (result.payment_status === 'paid') {
        navigation.dispatch(
          CommonActions.reset({
            index: 1,
            routes: [{name: 'TabStack'}, {name: 'PurchaseGiftCardFinish', params: finishParams}],
          }),
        );
      } else {
        navigation.navigate('PurchaseGiftCardFinish', finishParams);
      }
    } catch (err: AppError | unknown) {
      console.log('[gift-card] flow error', JSON.stringify(err));
      if (err instanceof AppError) {
        setSubmitError(err.message);
      } else if (err && typeof err === 'object' && 'message' in err) {
        setSubmitError(String((err as {message: unknown}).message));
      } else {
        setSubmitError(t('purchaseGiftCard:errorGeneric'));
      }
    } finally {
      setLoading(false);
    }
  }, [
    amount,
    cardVariant,
    contactPhone,
    dispatch,
    giftType,
    navigation,
    recipientEmail,
    selectedProviderToken,
    selectedPaymentToken,
    selectedService,
    t,
    validate,
  ]);

  const canSubmit =
    (giftType !== 'byAmount' ||
      (amount.trim() && parseInt(amount, 10) >= MIN_AMOUNT)) &&
    (giftType !== 'byService' || selectedService != null) &&
    recipientEmail.trim().length > 0 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail.trim()) &&
    (cardVariant !== 'physical' || contactPhone.trim().length > 0) &&
    (selectedPaymentToken === NEW_CARD_SELECTION ||
      selectedPaymentToken === APPLE_PAY_SELECTION ||
      selectedPaymentToken === GOOGLE_PAY_SELECTION ||
      selectedProviderToken != null);

  const renderRadioRow = useCallback(
    (value: string, label: string, selected: boolean, onSelect: () => void) => (
      <TouchableOpacity
        key={value}
        style={styles.radioRow}
        onPress={onSelect}
        activeOpacity={0.7}>
        <View style={styles.radioIcon}>
          {selected ? <RadioOn /> : <RadioOff />}
        </View>
        <Text font={'I14'} color={'black'} style={{marginTop: 2}}>
          {label}
        </Text>
      </TouchableOpacity>
    ),
    [],
  );

  const content = (
    <KeyboardAwareScrollView
      style={styles.keyboard}
      contentContainerStyle={styles.scrollContent}
      enableAutomaticScroll
      enableOnAndroid
      extraScrollHeight={24}
      keyboardDismissMode="on-drag"
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}>
        {/* Gift Card Options */}
        <View style={styles.card}>
          <Text font={'I14Semibold'} color={'black'} style={styles.cardTitle}>
            {t('purchaseGiftCard:giftCardOptions')}
          </Text>
          <View style={styles.radioGroup}>
            {renderRadioRow(
              'physical',
              t('purchaseGiftCard:physical'),
              cardVariant === 'physical',
              () => setCardVariant('physical'),
            )}
            {renderRadioRow(
              'digital',
              t('purchaseGiftCard:digital'),
              cardVariant === 'digital',
              () => setCardVariant('digital'),
            )}
          </View>
        </View>

        {/* Type */}
        <View style={styles.card}>
          <Text font={'I14Semibold'} color={'black'} style={styles.cardTitle}>
            {t('purchaseGiftCard:type')}
          </Text>
          <View style={styles.radioGroup}>
            {renderRadioRow(
              'byService',
              t('purchaseGiftCard:byService'),
              giftType === 'byService',
              () => setGiftType('byService'),
            )}
            {renderRadioRow(
              'byAmount',
              t('purchaseGiftCard:byAmount'),
              giftType === 'byAmount',
              () => setGiftType('byAmount'),
            )}
          </View>
        </View>

        {/* Amount (when By Amount) or Select service (when By Service) */}
        {giftType === 'byAmount' ? (
          <View style={styles.card}>
            <Text font={'I14Semibold'} color={'black'} style={styles.cardTitle}>
              {t('purchaseGiftCard:amount')}
            </Text>
            <TextInput
              type="textBrown"
              value={amount}
              onChangeText={text => {
                setAmount(text);
                setAmountError(false);
              }}
              placeholder={t('purchaseGiftCard:amountPlaceholder')}
              keyboardType="number-pad"
              error={amountError}
              containerStyle={styles.input}
            />
            {amountError && (
              <Text font={'I14'} color={'red'} style={styles.errorText}>
                {t('purchaseGiftCard:enterAmount')}
              </Text>
            )}
          </View>
        ) : (
          <View style={styles.card}>
            <Text font={'I14Semibold'} color={'black'} style={styles.cardTitle}>
              {t('purchaseGiftCard:selectService')}
            </Text>
            <TouchableOpacity
              style={styles.selectServicesRow}
              onPress={() =>
                navigation.navigate('AllServices', {
                  categoryId: undefined,
                  selectForGiftCard: true,
                  ...allServicesClearEditFlowParams,
                })
              }
              activeOpacity={0.7}>
              <Text
                font={'I14Semibold'}
                color={'green'}
                numberOfLines={1}
                style={styles.selectedServiceText}>
                {selectedService
                  ? selectedService.name
                  : t('purchaseGiftCard:selectServices')}
              </Text>
              <Plus />
            </TouchableOpacity>
          </View>
        )}

        {/* Recipient Email (both card types) */}
        <View style={styles.card}>
          <Text font={'I14Semibold'} color={'black'} style={styles.cardTitle}>
            {t('purchaseGiftCard:recipientEmail')}
          </Text>
          <TextInput
            type="textBrown"
            value={recipientEmail}
            onChangeText={text => {
              setRecipientEmail(text);
              setEmailError(false);
            }}
            placeholder={t('purchaseGiftCard:recipientEmailPlaceholder')}
            keyboardType="email-address"
            autoCapitalize="none"
            error={emailError}
            containerStyle={styles.input}
          />
          {emailError && (
            <Text font={'I14'} color={'red'} style={styles.errorText}>
              {t('purchaseGiftCard:enterEmail')}
            </Text>
          )}
        </View>

        {cardVariant === 'physical' && (
          <View style={styles.card}>
            <Text font={'I14Semibold'} color={'black'} style={styles.cardTitle}>
              {t('purchaseGiftCard:contactPhone')}
            </Text>
            <TextInput
              type="textBrown"
              value={contactPhone}
              onChangeText={text => {
                setContactPhone(text);
                setContactPhoneError(false);
              }}
              placeholder={t('purchaseGiftCard:contactPhonePlaceholder')}
              keyboardType="phone-pad"
              error={contactPhoneError}
              containerStyle={styles.input}
            />
            {contactPhoneError && (
              <Text font={'I14'} color={'red'} style={styles.errorText}>
                {t('purchaseGiftCard:enterContactPhone')}
              </Text>
            )}
          </View>
        )}

        {/* Payment Method */}
        <View style={styles.card}>
          <Text font={'I14Semibold'} color={'black'} style={styles.cardTitle}>
            {t('purchaseGiftCard:paymentMethod')}
          </Text>
          {Platform.OS === 'ios' ? (
            <TouchableOpacity
              onPress={() => {
                dispatch(
                  setGiftCardPaymentSelection({
                    providerToken: null,
                    selectedPaymentLast4: null,
                    selectedPaymentToken: APPLE_PAY_SELECTION,
                  }),
                );
              }}
              style={styles.paymentRow}>
              {selectedPaymentToken === APPLE_PAY_SELECTION ? (
                <RadioOn />
              ) : (
                <RadioOff />
              )}
              <View style={styles.paymentIconWrap}>
                <ApplePayMark width={48} height={32} />
              </View>
              <Text font={'I14'} color={'black'} style={styles.paymentRowText}>
                {t('confirmOrder:applePay')}
              </Text>
            </TouchableOpacity>
          ) : null}
          {Platform.OS === 'android' ? (
            <TouchableOpacity
              onPress={() => {
                dispatch(
                  setGiftCardPaymentSelection({
                    providerToken: null,
                    selectedPaymentLast4: null,
                    selectedPaymentToken: GOOGLE_PAY_SELECTION,
                  }),
                );
              }}
              style={styles.paymentRow}>
              {selectedPaymentToken === GOOGLE_PAY_SELECTION ? (
                <RadioOn />
              ) : (
                <RadioOff />
              )}
              <View style={styles.paymentIconWrap}>
                <GooglePayMark width={48} height={32} />
              </View>
              <Text font={'I14'} color={'black'} style={styles.paymentRowText}>
                {t('confirmOrder:googlePay')}
              </Text>
            </TouchableOpacity>
          ) : null}
          <TouchableOpacity onPress={onSelectNewCard} style={styles.paymentRow}>
            {selectedPaymentToken === NEW_CARD_SELECTION ? (
              <RadioOn />
            ) : (
              <RadioOff />
            )}
            <View style={styles.paymentIconWrap}>
              <PaymentIcon type={'generic'} width={48} height={32} />
            </View>
            <Text font={'I14'} color={'black'} style={styles.paymentRowText}>
              {t('confirmOrder:paymentNewCard')}
            </Text>
          </TouchableOpacity>
          {payments.map(item => (
            <TouchableOpacity
              key={item.id}
              onPress={() => {
                dispatch(
                  setGiftCardPaymentSelection({
                    providerToken: String(item.id),
                    selectedPaymentLast4: null,
                    selectedPaymentToken: null,
                  }),
                );
              }}
              style={styles.paymentRow}>
              {selectedProviderToken === String(item.id) ? (
                <RadioOn />
              ) : (
                <RadioOff />
              )}
              <View style={styles.paymentIconWrap}>
                <PaymentIcon
                  type={
                    getCardIconType(item.name) as ComponentProps<
                      typeof PaymentIcon
                    >['type']
                  }
                  width={48}
                  height={32}
                />
              </View>
              <Text font={'I14'} color={'black'} style={styles.paymentRowText}>
                {t('confirmOrder:paymentSavedCard', {
                  last4: item.lastFour ?? '',
                })}
              </Text>
            </TouchableOpacity>
          ))}
          {paymentError ? (
            <Text font={'I12'} color={'red'} style={styles.paymentError}>
              {t(paymentError as 'confirmOrder:paymentSelectMethod')}
            </Text>
          ) : null}
        </View>

        {submitError ? (
          <Text font={'I14'} color={'red'} style={styles.submitError}>
            {submitError}
          </Text>
        ) : null}
        <Button
          text={t('purchaseGiftCard:pay')}
          onPress={onPay}
          style={styles.payButton}
          disabled={!canSubmit || loading}
          loading={loading}
        />
    </KeyboardAwareScrollView>
  );

  return content;
};

export default PurchaseGiftCard;

const styles = StyleSheet.create((theme, rt) => ({
  card: {
    backgroundColor: theme.background.white,
    borderRadius: 20,
    gap: 12,
    marginBottom: 12,
    padding: 16,
  },
  cardTitle: {
    marginBottom: 0,
  },
  errorText: {
    marginTop: 4,
  },
  input: {
    backgroundColor: theme.background.bg,
    marginTop: 4,
  },
  keyboard: {
    flex: 1,
  },
  payButton: {
    marginBottom: 40,
    marginTop: 8,
  },
  paymentError: {
    marginTop: 4,
  },
  paymentIconWrap: {
    alignItems: 'center',
    height: 32,
    justifyContent: 'center',
    width: 48,
  },
  paymentRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  paymentRowText: {
    marginTop: 2,
  },
  radioGroup: {
    gap: 12,
  },
  radioIcon: {
    marginTop: 2,
  },
  radioRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 24 + rt.insets.bottom,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  selectServicesRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  selectedServiceText: {
    flex: 1,
  },
  submitError: {
    marginBottom: 8,
    marginTop: 4,
  },
  walletButton: {
    height: 60,
    marginVertical: 8,
  },
}));
