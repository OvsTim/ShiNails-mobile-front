import {FC, useCallback, useState} from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  useFocusEffect,
  useNavigation,
  useRoute,
  RouteProp,
} from '@react-navigation/native';
import type {Service} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {getUserProfileRequest, purchaseGiftCardRequest} from 'appRedux/thunks';
import {setSelectedServiceForGiftCard} from 'appRedux/UserDataSlice';
import {Button, Text, TextInput} from 'common/components';
import type {RootStackParamList} from 'navigation/paramList';
import {useTranslation} from 'react-i18next';
import {PaymentIcon} from 'react-native-payment-icons';
import {StyleSheet} from 'react-native-unistyles';
import {AppError} from 'utils/handler.tsx';
import {getCardIconType} from 'utils/paymentIcons';
import ApplePay from '../../../assets/svg/ApplePay.tsx';
import GooglePay from '../../../assets/svg/GooglePay.tsx';
import Plus from '../../../assets/svg/Plus.tsx';
import RadioOff from '../../../assets/svg/RadioOff.tsx';
import RadioOn from '../../../assets/svg/RadioOn.tsx';

type CardVariant = 'physical' | 'digital';
type GiftType = 'byService' | 'byAmount';

const MIN_AMOUNT = 300;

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

  const [cardVariant, setCardVariant] = useState<CardVariant>(
    () => params?.preselectedVariant ?? 'digital',
  );
  const [giftType, setGiftType] = useState<GiftType>('byAmount');
  const [amount, setAmount] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [selectedPaymentToken, setSelectedPaymentToken] = useState<
    string | null
  >(null);
  const [selectedPaymentLast4, setSelectedPaymentLast4] = useState<
    string | null
  >(null);
  const platformPayToken = Platform.OS === 'ios' ? 'apple_pay' : 'google_pay';
  const [selectedPlatformPay, setSelectedPlatformPay] = useState(false);
  const [savedPaymentMethodId, setSavedPaymentMethodId] = useState<
    number | null
  >(null);
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  const [amountError, setAmountError] = useState(false);
  const [emailError, setEmailError] = useState(false);
  const [contactNameError, setContactNameError] = useState(false);
  const [contactPhoneError, setContactPhoneError] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      dispatch(getUserProfileRequest());
      const token = params?.paymentToken;
      const last4 = params?.paymentLast4;
      if (token != null && token !== '') {
        setSelectedPlatformPay(false);
        setSelectedPaymentToken(token);
        setSavedPaymentMethodId(null);
        if (last4 != null) setSelectedPaymentLast4(last4);
        navigation.setParams({
          paymentToken: undefined,
          paymentLast4: undefined,
        });
      }
      if (selectedServiceForGiftCard) {
        setSelectedService(selectedServiceForGiftCard);
        dispatch(setSelectedServiceForGiftCard(null));
      }
    }, [
      dispatch,
      navigation,
      params?.paymentToken,
      params?.paymentLast4,
      selectedServiceForGiftCard,
    ]),
  );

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

    const hasPaymentSelection =
      (selectedPaymentToken != null && selectedPaymentToken !== '') ||
      savedPaymentMethodId != null;
    if (!hasPaymentSelection) {
      setPaymentError('confirmOrder:paymentSelectMethod');
      ok = false;
    }
    return ok;
  }, [
    amount,
    cardVariant,
    contactName,
    contactPhone,
    giftType,
    recipientEmail,
    savedPaymentMethodId,
    selectedPaymentToken,
    selectedService,
  ]);

  const onPay = useCallback(async () => {
    if (!validate()) return;
    setSubmitError(null);
    const hasPaymentSelection =
      (selectedPaymentToken != null && selectedPaymentToken !== '') ||
      savedPaymentMethodId != null;
    if (!hasPaymentSelection) {
      setPaymentError('confirmOrder:paymentSelectMethod');
      return;
    }
    setPaymentError(null);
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
      ...(selectedPaymentToken != null && selectedPaymentToken !== ''
        ? {paymentToken: selectedPaymentToken}
        : savedPaymentMethodId != null
          ? {savedPaymentMethodId}
          : {}),
    };
    try {
      const result = (await dispatch(
        purchaseGiftCardRequest(payload),
      ).unwrap()) as {
        data?: {id: number; code: string};
        redirectUrl?: string;
        confirmationUrl?: string;
      };

      const finishParams: RootStackParamList['PurchaseGiftCardFinish'] = {
        variant: cardVariant,
      };
      if (result?.data != null) {
        finishParams.giftCardId = result.data.id;
        finishParams.giftCardCode = result.data.code;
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

      if (paymentUrl) {
        navigation.navigate('PaymentConfirmationWebView', {
          url: paymentUrl,
          mode: 'giftCard',
          giftFinishParams: finishParams,
        });
      } else {
        navigation.navigate('PurchaseGiftCardFinish', finishParams);
      }
    } catch (err: AppError | unknown) {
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
    savedPaymentMethodId,
    selectedPaymentToken,
    selectedService,
    t,
    validate,
  ]);

  const hasPaymentSelection =
    (selectedPaymentToken != null && selectedPaymentToken !== '') ||
    savedPaymentMethodId != null;
  const canSubmit =
    hasPaymentSelection &&
    (giftType !== 'byAmount' ||
      (amount.trim() && parseInt(amount, 10) >= MIN_AMOUNT)) &&
    (giftType !== 'byService' || selectedService != null) &&
    recipientEmail.trim().length > 0 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipientEmail.trim()) &&
    (cardVariant !== 'physical' ||
      (contactName.trim().length > 0 && contactPhone.trim().length > 0));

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

  return (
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
          <TouchableOpacity
            onPress={() => {
              setSelectedPlatformPay(true);
              setSavedPaymentMethodId(null);
              setSelectedPaymentToken(platformPayToken);
              setSelectedPaymentLast4(null);
            }}
            style={styles.paymentRow}>
            {selectedPlatformPay ? <RadioOn /> : <RadioOff />}
            {Platform.OS === 'ios' ? (
              <View style={styles.paymentIconWrap}>
                <ApplePay width={48} height={32} />
              </View>
            ) : (
              <View style={styles.paymentIconWrap}>
                <GooglePay/>
              </View>
            )}
            <Text font={'I14'} color={'black'} style={styles.paymentRowText}>
              {Platform.OS === 'ios' ? 'Apple Pay' : 'Google Pay'}
            </Text>
          </TouchableOpacity>

          {payments.map(item => (
            <TouchableOpacity
              key={item.id}
              onPress={() => {
                setSelectedPlatformPay(false);
                setSavedPaymentMethodId(item.id);
                setSelectedPaymentToken(null);
                setSelectedPaymentLast4(null);
              }}
              style={styles.paymentRow}>
              {savedPaymentMethodId === item.id ? <RadioOn /> : <RadioOff />}
              <View style={styles.paymentIconWrap}>
                <PaymentIcon
                  type={getCardIconType(item.type)}
                  width={48}
                  height={32}
                />
              </View>
              <Text font={'I14'} color={'black'} style={styles.paymentRowText}>
                {t('confirmOrder:paymentSavedCard', {last4: item.lastFour})}
              </Text>
            </TouchableOpacity>
          ))}

          <TouchableOpacity
            onPress={() => {
              setSelectedPlatformPay(false);
              setSavedPaymentMethodId(null);
              setSelectedPaymentToken(null);
              setSelectedPaymentLast4(null);
              navigation.navigate('AddPaymentMethod', {
                fromPurchaseGiftCard: true,
              });
            }}
            style={styles.paymentRow}>
            {selectedPaymentToken != null && !selectedPlatformPay ? (
              <RadioOn />
            ) : (
              <RadioOff />
            )}
            <View style={styles.paymentIconWrap}>
              <PaymentIcon type={'generic'} width={48} height={32} />
            </View>
            <Text font={'I14'} color={'black'} style={styles.paymentRowText}>
              {selectedPaymentToken != null &&
              !selectedPlatformPay &&
              selectedPaymentLast4
                ? t('confirmOrder:paymentSavedCard', {
                    last4: selectedPaymentLast4,
                  })
                : t('confirmOrder:paymentNewCard')}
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
  paymentError: {
    marginTop: 4,
  },
  paymentRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  paymentIconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 32,
    width: 48,
  },
  payButton: {
    marginBottom: 40,
    marginTop: 8,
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
    paddingBottom: 24,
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
}));
