import {ComponentProps, FC, useCallback, useEffect, useState} from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';
import {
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
import {PaymentIcon} from 'react-native-payment-icons';
import {StyleSheet} from 'react-native-unistyles';
import {AppError} from 'utils/handler.tsx';
import {getCardIconType} from 'utils/paymentIcons';
import Plus from '../../../assets/svg/Plus.tsx';
import RadioOff from '../../../assets/svg/RadioOff.tsx';
import RadioOn from '../../../assets/svg/RadioOn.tsx';

type CardVariant = 'physical' | 'digital';
type GiftType = 'byService' | 'byAmount';

const MIN_AMOUNT = 300;
const NEW_CARD_SELECTION = '__new_card__';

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
  const [contactName, setContactName] = useState(
    () => draft?.contactName ?? '',
  );
  const [contactPhone, setContactPhone] = useState(
    () => draft?.contactPhone ?? '',
  );
  const [selectedService, setSelectedService] = useState<Service | null>(
    () => draft?.selectedService ?? null,
  );

  const [amountError, setAmountError] = useState(false);
  const [emailError, setEmailError] = useState(false);
  const [contactNameError, setContactNameError] = useState(false);
  const [contactPhoneError, setContactPhoneError] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const isFocused = useIsFocused();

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
        contactName,
        contactPhone,
        giftType,
        recipientEmail,
        selectedService,
      }),
    );
  }, [
    amount,
    cardVariant,
    contactName,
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
        contactName,
        contactPhone,
        giftType,
        recipientEmail,
        selectedService,
      }),
    );
  }, [
    amount,
    cardVariant,
    contactName,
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
    setContactNameError(false);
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

    if (cardVariant === 'physical') {
      if (!contactName.trim()) {
        setContactNameError(true);
        ok = false;
      }

      if (!contactPhone.trim()) {
        setContactPhoneError(true);
        ok = false;
      }
    }

    return ok;
  }, [
    amount,
    cardVariant,
    contactName,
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
    if (!isNewCardSelected && selectedProviderToken == null) {
      setPaymentError('confirmOrder:paymentSelectMethod');
      return;
    }

    let paymentTokenForRequest: string | null = null;
    // Backend-driven checkout: new card goes through redirectUrl flow,
    // so we do not send paymentToken for this branch.
    setLoading(true);
    const payload = {
      recipientEmail: recipientEmail.trim(),
      type: cardVariant,
      valueType: (giftType === 'byAmount' ? 'amount' : 'service') as
        | 'amount'
        | 'service',
      ...(giftType === 'byAmount' && {amount: parseInt(amount, 10)}),
      ...(giftType === 'byService' &&
        selectedService != null && {serviceId: selectedService.id}),
      ...(cardVariant === 'physical' && {
        contactName: contactName.trim(),
        contactPhone: contactPhone.trim(),
      }),
      ...(paymentTokenForRequest != null && paymentTokenForRequest !== ''
        ? {paymentToken: paymentTokenForRequest}
        : selectedProviderToken != null
        ? {providerToken: selectedProviderToken}
        : {}),
    };
    try {
      console.log('[gift-card] purchase request', JSON.stringify(payload));
      const result = (await dispatch(
        purchaseGiftCardRequest(payload),
      ).unwrap()) as {
        data?: {id: number; code: string};
        giftCardId?: number;
        code?: string;
        redirectUrl?: string;
        confirmationUrl?: string;
      };
      console.log('[gift-card] purchase response', JSON.stringify(result));

      const finishParams: RootStackParamList['PurchaseGiftCardFinish'] = {
        variant: cardVariant,
      };
      if (result?.data != null) {
        finishParams.giftCardId = result.data.id;
        finishParams.giftCardCode = result.data.code;
      } else if (result?.giftCardId != null) {
        finishParams.giftCardId = result.giftCardId;
        if (result.code != null) {
          finishParams.giftCardCode = result.code;
        }
      }

      const redirectUrl = result?.redirectUrl;
      const confirmationUrl = result?.confirmationUrl;
      const hasRedirectUrl =
        redirectUrl != null &&
        typeof redirectUrl === 'string' &&
        redirectUrl !== '';
      const hasConfirmationUrl =
        confirmationUrl != null &&
        typeof confirmationUrl === 'string' &&
        confirmationUrl !== '';
      const paymentUrl = hasRedirectUrl
        ? redirectUrl
        : hasConfirmationUrl
        ? confirmationUrl
        : undefined;

      dispatch(clearPurchaseGiftCardDraft());
      if (paymentUrl) {
        navigation.navigate('PaymentConfirmationWebView', {
          giftFinishParams: finishParams,
          mode: 'giftCard',
          url: paymentUrl,
        });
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
    contactName,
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
    (cardVariant !== 'physical' ||
      (contactName.trim().length > 0 && contactPhone.trim().length > 0)) &&
    (selectedPaymentToken === NEW_CARD_SELECTION ||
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
    <KeyboardAvoidingView
      style={styles.keyboard}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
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

        {/* Contact Name & Phone (required for physical card) */}
        {cardVariant === 'physical' && (
          <View style={styles.card}>
            <Text font={'I14Semibold'} color={'black'} style={styles.cardTitle}>
              {t('purchaseGiftCard:contactName')}
            </Text>
            <TextInput
              type="textBrown"
              value={contactName}
              onChangeText={text => {
                setContactName(text);
                setContactNameError(false);
              }}
              placeholder={t('purchaseGiftCard:contactNamePlaceholder')}
              error={contactNameError}
              containerStyle={styles.input}
            />
            {contactNameError && (
              <Text font={'I14'} color={'red'} style={styles.errorText}>
                {t('purchaseGiftCard:enterContactName')}
              </Text>
            )}
            <Text
              font={'I14Semibold'}
              color={'black'}
              style={[styles.cardTitle, styles.contactFieldLabel]}>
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
          {payments.map(item => (
            <TouchableOpacity
              key={item.id}
              onPress={() => {
                dispatch(
                  setGiftCardPaymentSelection({
                    providerToken: item.providerToken,
                    selectedPaymentLast4: null,
                    selectedPaymentToken: null,
                  }),
                );
              }}
              style={styles.paymentRow}>
              {selectedProviderToken === item.providerToken ? (
                <RadioOn />
              ) : (
                <RadioOff />
              )}
              <View style={styles.paymentIconWrap}>
                <PaymentIcon
                  type={
                    getCardIconType(item.type) as ComponentProps<
                      typeof PaymentIcon
                    >['type']
                  }
                  width={48}
                  height={32}
                />
              </View>
              <Text font={'I14'} color={'black'} style={styles.paymentRowText}>
                {t('confirmOrder:paymentSavedCard', {last4: item.lastFour})}
              </Text>
            </TouchableOpacity>
          ))}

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
      </ScrollView>
    </KeyboardAvoidingView>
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
  contactFieldLabel: {
    marginTop: 8,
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
