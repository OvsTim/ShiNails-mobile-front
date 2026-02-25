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
} from '@react-navigation/native';
import type {Service} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {purchaseGiftCardRequest} from 'appRedux/thunks';
import {setSelectedServiceForGiftCard} from 'appRedux/UserDataSlice';
import {Button, Text, TextInput} from 'common/components';
import type {RootStackParamList} from 'navigation/paramList';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import {AppError} from 'utils/handler.tsx';
import Plus from '../../../assets/svg/Plus.tsx';
import RadioOff from '../../../assets/svg/RadioOff.tsx';
import RadioOn from '../../../assets/svg/RadioOn.tsx';

type CardVariant = 'physical' | 'digital';
type GiftType = 'byService' | 'byAmount';
type PaymentOption = 'mastercard' | 'applePay' | 'stcPay' | 'mada';

const MIN_AMOUNT = 300;

const PurchaseGiftCard: FC = () => {
  const {t} = useTranslation(['purchaseGiftCard']);
  const navigation = useNavigation();
  const route = useRoute();
  const params = route.params as
    | {preselectedVariant?: 'digital' | 'physical'}
    | undefined;
  const dispatch = useAppDispatch();
  const selectedServiceForGiftCard = useAppSelector(
    state => state.data.selectedServiceForGiftCard,
  );

  const [cardVariant, setCardVariant] = useState<CardVariant>(
    () => params?.preselectedVariant ?? 'digital',
  );
  const [giftType, setGiftType] = useState<GiftType>('byAmount');
  const [amount, setAmount] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [payment, setPayment] = useState<PaymentOption | null>(null);
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  const [amountError, setAmountError] = useState(false);
  const [emailError, setEmailError] = useState(false);
  const [contactNameError, setContactNameError] = useState(false);
  const [contactPhoneError, setContactPhoneError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      if (selectedServiceForGiftCard) {
        setSelectedService(selectedServiceForGiftCard);
        dispatch(setSelectedServiceForGiftCard(null));
      }
    }, [dispatch, selectedServiceForGiftCard]),
  );

  const paymentOptions: {key: PaymentOption; label: string}[] = [
    {key: 'mastercard', label: t('purchaseGiftCard:mastercardVisa')},
    {key: 'applePay', label: t('purchaseGiftCard:applePayAndroidPay')},
    {key: 'stcPay', label: t('purchaseGiftCard:stcPay')},
    {key: 'mada', label: t('purchaseGiftCard:mada')},
  ];

  const validate = useCallback((): boolean => {
    let ok = true;
    setAmountError(false);
    setEmailError(false);
    setContactNameError(false);
    setContactPhoneError(false);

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

    if (!payment) ok = false;
    return ok;
  }, [
    amount,
    cardVariant,
    contactName,
    contactPhone,
    giftType,
    payment,
    recipientEmail,
    selectedService,
  ]);

  const onPay = useCallback(async () => {
    if (!validate()) return;
    setSubmitError(null);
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
    };
    try {
      const result = (await dispatch(
        purchaseGiftCardRequest(payload),
      ).unwrap()) as Record<string, unknown>;

      const finishParams: RootStackParamList['PurchaseGiftCardFinish'] = {
        variant: cardVariant,
      };

      if (cardVariant === 'digital' && result != null) {
        const data = result.data as Record<string, unknown> | undefined;

        if (data != null) {
          finishParams.giftCardId =
            typeof data.id === 'number' ? data.id : undefined;
          finishParams.giftCardCode =
            typeof data.code === 'string' ? data.code : undefined;
        }
      }

           navigation.navigate('PurchaseGiftCardFinish', finishParams);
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
    selectedService,
    t,
    validate,
  ]);

  const canSubmit =
    payment !== null &&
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
          <View style={styles.radioGroup}>
            {paymentOptions.map(({key, label}) =>
              renderRadioRow(key, label, payment === key, () =>
                setPayment(key),
              ),
            )}
          </View>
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
  payButton: {
    marginBottom: 40,
    marginTop: 8,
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
