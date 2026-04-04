import {ComponentProps, useState} from 'react';
import {
  NativeSyntheticEvent,
  Platform,
  ScrollView,
  TextInputContentSizeChangeEventData,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  ApplePay as CheckoutApplePay,
  CheckoutProvider,
  GooglePay as CheckoutGooglePay,
} from '@checkout.com/checkout-react-native-components';
import useConfirmOrderController from 'AppLayer/ConfirmOrder/controller.tsx';
import {Button, Text, TextInput} from 'common/components';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import {useTranslation} from 'react-i18next';
import {PaymentIcon} from 'react-native-payment-icons';

dayjs.extend(duration);
import {StyleSheet} from 'react-native-unistyles';
import {checkoutConfig} from '../../../config/checkout';
import {collapseSlotsIfSingleSpecialist} from 'utils/bookingVisitSlots';
import {getCardIconType} from 'utils/paymentIcons';
import ApplePay from '../../../assets/svg/ApplePay.tsx';
import GooglePay from '../../../assets/svg/GooglePay.tsx';
import PencilLine from '../../../assets/svg/PencilLine.tsx';
import Plus from '../../../assets/svg/Plus.tsx';
import RadioOff from '../../../assets/svg/RadioOff.tsx';
import RadioOn from '../../../assets/svg/RadioOn.tsx';

const NOTES_LINE_HEIGHT = 20;
const NOTES_VERTICAL_PADDING = 36;
const NOTES_INITIAL_LINES = 4;
const NOTES_MIN_HEIGHT =
  NOTES_LINE_HEIGHT * NOTES_INITIAL_LINES + NOTES_VERTICAL_PADDING;

function normalizeAppointmentRaw(raw: unknown): string | null {
  if (raw == null) return null;
  if (typeof raw === 'number' && Number.isFinite(raw)) {
    return new Date(raw).toISOString();
  }
  const s = String(raw).trim();
  return s !== '' ? s : null;
}

/** Parse slot/global appointment values for display (ISO strings, timestamps, edge formats). */
function dayjsForAppointmentDisplay(raw: unknown): dayjs.Dayjs | null {
  const s = normalizeAppointmentRaw(raw);
  if (s == null) return null;
  const d = dayjs(s);
  if (d.isValid()) return d;
  const ms = Date.parse(s);
  if (!Number.isNaN(ms)) return dayjs(ms);
  return null;
}

const ConfirmOrder = () => {
  const {t} = useTranslation(['confirmOrder']);
  const controller = useConfirmOrderController();
  const [notesHeight, setNotesHeight] = useState(NOTES_MIN_HEIGHT);

  const onNotesContentSizeChange = (
    e: NativeSyntheticEvent<TextInputContentSizeChangeEventData>,
  ) => {
    const contentHeight = e.nativeEvent.contentSize.height;
    setNotesHeight(
      Math.max(NOTES_MIN_HEIGHT, contentHeight + NOTES_VERTICAL_PADDING),
    );
  };

  const renderSelectedServices = () => {
    return (
      <View style={styles.card}>
        <Text font={'I14Semibold'}>{t('confirmOrder:selectedServices')}</Text>
        {controller.selectedServices?.map(service => {
          const effectivePrice = controller.getEffectivePriceForService(
            service.id,
            service.price,
          );
          return (
            <View key={service.id} style={styles.serviceRow}>
              <Text
                font={'I14'}
                numberOfLines={1}
                ellipsizeMode={'tail'}
                style={styles.serviceText}
                color={'primary'}>
                {service.name}
              </Text>
              <Text font={'I14'}>
                {effectivePrice === 0
                  ? '0'
                  : t('confirmOrder:sar') + ' ' + effectivePrice}
              </Text>
            </View>
          );
        })}
        {!controller.isEdit ? (
          <>
            <TouchableOpacity
              onPress={controller.onSelectServices}
              style={styles.serviceRow}>
              <Text font={'I14Semibold'} color={'green'}>
                {t('confirmOrder:selectedServicesAdd')}
              </Text>
              <Plus />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={controller.onEditSelectedServices}
              style={styles.serviceRow}>
              <Text font={'I14Semibold'} color={'green'}>
                {t('confirmOrder:selectedServicesEdit')}
              </Text>
              <PencilLine />
            </TouchableOpacity>
          </>
        ) : null}
      </View>
    );
  };

  const renderSelectedSpecialists = () => {
    const rawSlots = controller.selectedVisitSlots ?? [];
    const specialist = controller.selectedSpecialist;
    const rows =
      rawSlots.length > 0
        ? collapseSlotsIfSingleSpecialist(rawSlots)
        : specialist
          ? [
              {
                appointmentDate: '',
                specialistId: specialist.id,
                specialistName: specialist.name,
              },
            ]
          : [];
    const singleSlotDate = controller.appointmentDate;
    return (
      <View style={styles.card}>
        <Text font={'I14Semibold'}>
          {rows.length > 1
            ? t('confirmOrder:selectedSpecialists')
            : t('confirmOrder:selectedSpecialist')}
        </Text>
        {rows.length > 0 ? (
          <>
            {rows.map((slot, index) => {
              const displayD =
                dayjsForAppointmentDisplay(slot.appointmentDate) ??
                dayjsForAppointmentDisplay(singleSlotDate);
              const isValidDate =
                displayD != null && displayD.isValid();
              return (
                <View
                  key={`${slot.specialistId ?? 's'}-${index}`}
                  style={styles.slotRow}>
                  <Text font={'I14'} style={styles.slotName}>
                    {slot.specialistName ?? `Specialist #${slot.specialistId}`}
                  </Text>
                  <View style={styles.dateRow}>
                    <Text font={'I14'} style={styles.dateText}>
                      {isValidDate ? displayD.format('MMMM DD') : '—'}
                    </Text>
                    <View style={styles.dot} />
                    <Text font={'I14'} style={styles.dateText}>
                      {isValidDate ? displayD.format('HH:mm') : '—'}
                    </Text>
                  </View>
                </View>
              );
            })}
            {!controller.isEdit ? (
              <TouchableOpacity
                onPress={controller.onSelectAnotherMaster}
                style={styles.serviceRow}>
                <Text font={'I14Semibold'} color={'green'}>
                  {t('confirmOrder:selectAnotherSpecialist')}
                </Text>
                <PencilLine />
              </TouchableOpacity>
            ) : null}
          </>
        ) : (() => {
          const d = dayjsForAppointmentDisplay(controller.appointmentDate);
          const ok = d != null && d.isValid();
          return (
            <>
              <Text font={'I14'}>{controller.selectedSpecialist?.name}</Text>
              <View style={styles.dateRow}>
                <Text font={'I14'} style={styles.dateText}>
                  {ok ? d!.format('MMMM DD') : '—'}
                </Text>
                <View style={styles.dot} />
                <Text font={'I14'} style={styles.dateText}>
                  {ok ? d!.format('HH:mm') : '—'}
                </Text>
              </View>
              {!controller.isEdit ? (
                <TouchableOpacity
                  onPress={controller.onSelectAnotherMaster}
                  style={styles.serviceRow}>
                  <Text font={'I14Semibold'} color={'green'}>
                    {t('confirmOrder:selectAnotherSpecialist')}
                  </Text>
                  <PencilLine />
                </TouchableOpacity>
              ) : null}
            </>
          );
        })()}
      </View>
    );
  };

  const formatDurationMinutes = (totalMinutes: number) => {
    const d = dayjs.duration(totalMinutes, 'minutes');
    const hours = d.hours();
    const minutes = d.minutes();
    if (hours > 0 && minutes > 0)
      return `${hours} ${t('confirmOrder:hours')} ${minutes} ${t(
        'confirmOrder:minutes',
      )}`;
    if (hours > 0) return `${hours} ${t('confirmOrder:hours')}`;
    return `${minutes} ${t('confirmOrder:minutes')}`;
  };

  const renderTotalAmount = () => {
    const vr = controller.validateResult;
    const useServerTotals =
      vr && (vr.totalPrice != null || vr.remainingToPay != null);
    const hasDiscount = useServerTotals
      ? Boolean(
          vr?.discountApplied != null &&
            vr.discountApplied !== '' &&
            Number.parseFloat(String(vr.discountApplied).replace(/^-/, '')) !==
              0,
        )
      : controller.giftDiscount > 0;
    const subtotalDisplay =
      useServerTotals && vr?.totalPrice != null
        ? vr.totalPrice
        : controller.selectedServices
        ? String(controller.subtotal)
        : '';
    const discountDisplayRaw =
      useServerTotals && vr?.discountApplied != null
        ? vr.discountApplied
        : String(controller.giftDiscount);
    const discountDisplay = discountDisplayRaw.startsWith('-')
      ? discountDisplayRaw.slice(1)
      : discountDisplayRaw;
    const totalDisplay = useServerTotals
      ? vr?.remainingToPay ??
        vr?.totalPrice ??
        (controller.selectedServices ? String(controller.effectiveTotal) : '')
      : controller.selectedServices
      ? String(controller.effectiveTotal)
      : '';
    const durationDisplay =
      useServerTotals && vr?.totalDuration != null
        ? formatDurationMinutes(vr.totalDuration)
        : formatDurationMinutes(controller.totalDurationMinutes);

    return (
      <View style={styles.card}>
        <Text font={'I14Semibold'}>{t('confirmOrder:totalAmount')}</Text>
        <View style={styles.serviceRow}>
          <Text font={'I14'}>
            {t('confirmOrder:services') +
              ': ' +
              (controller.selectedServices?.length ?? 0)}
          </Text>
          <Text font={'I14'}>
            {subtotalDisplay
              ? t('confirmOrder:sar') + ' ' + subtotalDisplay
              : ''}
          </Text>
        </View>
        {hasDiscount ? (
          <>
            <View style={styles.serviceRow}>
              <Text font={'I14'} color={'green'}>
                {t('confirmOrder:giftCardDiscount')}
              </Text>
              <Text font={'I14'} color={'green'}>
                {'- ' + t('confirmOrder:sar') + ' ' + discountDisplay}
              </Text>
            </View>
            <View style={styles.serviceRow}>
              <Text font={'I14Semibold'}>{t('confirmOrder:total')}</Text>
              <Text font={'I14Semibold'}>
                {totalDisplay ? t('confirmOrder:sar') + ' ' + totalDisplay : ''}
              </Text>
            </View>
          </>
        ) : null}
        {controller.isEdit && controller.needsPayment && vr?.remainingToPay != null && vr.remainingToPay !== '' ? (
          <View style={styles.serviceRow}>
            <Text font={'I14Semibold'}>{t('confirmOrder:remainingToPay')}</Text>
            <Text font={'I14Semibold'}>
              {t('confirmOrder:sar') + ' ' + vr.remainingToPay}
            </Text>
          </View>
        ) : null}
        <View style={styles.serviceRow}>
          <Text font={'I14'}>{t('confirmOrder:totalTime')}</Text>
          <Text font={'I14'}>{durationDisplay}</Text>
        </View>
      </View>
    );
  };

  const renderGiftCertificate = () => {
    if (controller.isEdit) return null;
    const card = controller.appliedGiftCard;
    return (
      <View style={styles.cardGreen}>
        <Text font={'I14'} color={'white'}>
          {t('confirmOrder:giftCertificate')}
        </Text>
        {card ? (
          <>
            <Text font={'I14'} color={'white'}>
              {t('confirmOrder:giftCardApplied')}
              {card.code.length >= 4 ? ' •••' + card.code.slice(-4) : ''}
            </Text>
            <Button
              text={t('confirmOrder:removeGiftCard')}
              onPress={controller.onRemoveGiftCard}
              variant={'white'}
              style={styles.giftCardButton}
            />
          </>
        ) : (
          <>
            <TextInput
              value={controller.giftCode}
              onChangeText={controller.setGiftCode}
              type={'textBrown'}
              placeholder={t('confirmOrder:enterGiftCodePh')}
            />
            {controller.giftCardError ? (
              <Text font={'I12'} style={styles.giftCardError} color={'primary'}>
                {controller.giftCardError === 'INVALID_GIFT_CARD_CODE'
                  ? t('confirmOrder:invalidGiftCardCode')
                  : controller.giftCardError}
              </Text>
            ) : null}
            <Button
              disabled={!controller.giftCode.trim()}
              loading={controller.verifyLoading}
              text={t('confirmOrder:applyGiftCode')}
              onPress={controller.onVerifyGiftCode}
              variant={'white'}
              style={styles.giftCardButton}
            />
          </>
        )}
      </View>
    );
  };

  const renderVisitNotes = () => {
    return (
      <View style={styles.card}>
        <Text font={'I14Semibold'}>{t('confirmOrder:visitNotes')}</Text>
        <TextInput
          multiline
          style={styles.notesText}
          value={controller.commentary}
          onChangeText={controller.setCommentary}
          onContentSizeChange={onNotesContentSizeChange}
          containerStyle={[styles.notesContainer, {height: notesHeight}]}
          type={'textBrown'}
          placeholder={t('confirmOrder:visitNotesPh')}
        />
      </View>
    );
  };

  const renderPaymentMethod = () => {
    if (!controller.needsPayment) return null;
    const platformPayLabel = Platform.OS === 'ios' ? 'Apple Pay' : 'Google Pay';
    const PlatformPayIcon = Platform.OS === 'ios' ? ApplePay : GooglePay;
    const selectedSavedId = controller.savedPaymentMethodId;
    const hasTokenizedNewCard =
      controller.selectedPaymentToken != null && !controller.selectedPlatformPay;
    const isPlatformPaySelected = controller.selectedPlatformPay;
    // Cards use a 48x32 bounding icon; Google Pay SVG content looks shorter,
    // so we scale it slightly while staying centered in the same wrapper.
    const platformPayWidth = Platform.OS === 'ios' ? 48 : 50;
    const platformPayHeight = Platform.OS === 'ios' ? 32 : 34;
    return (
      <View style={styles.card}>
        <Text font={'I14Semibold'}>{t('confirmOrder:paymentMethod')}</Text>
        {/* Temporarily disabled Apple Pay / Google Pay option.
        <TouchableOpacity
          onPress={controller.onSelectPlatformPay}
          style={styles.paymentRow}>
          {isPlatformPaySelected ? <RadioOn /> : <RadioOff />}
          <View style={styles.paymentIconWrap}>
            <PlatformPayIcon width={platformPayWidth} height={platformPayHeight} />
          </View>
          <Text font={'I14'}>{platformPayLabel}</Text>
        </TouchableOpacity>
        {isPlatformPaySelected && checkoutConfig && controller.paymentSession ? (
          Platform.OS === 'ios' ? (
            <CheckoutApplePay
              ref={controller.applePayRef}
              style={styles.walletButton}
            />
          ) : (
            <CheckoutGooglePay
              ref={controller.googlePayRef}
              style={styles.walletButton}
            />
          )
        ) : isPlatformPaySelected && controller.paymentSessionLoading ? (
          <Text font={'I14'} style={styles.paymentError}>
            Loading…
          </Text>
        ) : null} */}
        {controller.paymentSessionError ? (
          <Text font={'I12'} color={'red'} style={styles.paymentError}>
            {t(controller.paymentSessionError as 'confirmOrder:paymentSelectMethod')}
          </Text>
        ) : null}
        {controller.payments.map(item => (
          <TouchableOpacity
            key={item.id}
            onPress={() => controller.onSelectSavedCard(item.id)}
            style={styles.paymentRow}>
            {selectedSavedId === item.id ? <RadioOn /> : <RadioOff />}
            <View style={styles.paymentIconWrap}>
              <PaymentIcon
                type={getCardIconType(item.type) as ComponentProps<typeof PaymentIcon>['type']}
                width={48}
                height={32}
              />
            </View>
            <Text font={'I14'}>
              {t('confirmOrder:paymentSavedCard', {last4: item.lastFour})}
            </Text>
          </TouchableOpacity>
        ))}
        {hasTokenizedNewCard ? (
          <>
            <View style={styles.paymentRow}>
              <RadioOn />
              <View style={styles.paymentIconWrap}>
                <PaymentIcon
                  type={getCardIconType('card') as ComponentProps<typeof PaymentIcon>['type']}
                  width={48}
                  height={32}
                />
              </View>
              <Text font={'I14'}>
                {controller.selectedPaymentLast4
                  ? t('confirmOrder:paymentNewCardWithLast4', {
                      last4: controller.selectedPaymentLast4,
                    })
                  : t('confirmOrder:paymentNewCard')}
              </Text>
            </View>
            <TouchableOpacity
              onPress={controller.onSelectNewCard}
              style={styles.paymentRow}>
              <RadioOff />
              <View style={styles.paymentIconWrap}>
                <PaymentIcon
                  type={getCardIconType('card') as ComponentProps<typeof PaymentIcon>['type']}
                  width={48}
                  height={32}
                />
              </View>
              <Text font={'I14'}>{t('confirmOrder:useAnotherCard')}</Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity
            onPress={controller.onSelectNewCard}
            style={styles.paymentRow}>
            <RadioOff />
            <View style={styles.paymentIconWrap}>
              <PaymentIcon
                type={getCardIconType('card') as ComponentProps<typeof PaymentIcon>['type']}
                width={48}
                height={32}
              />
            </View>
            <Text font={'I14'}>{t('confirmOrder:paymentNewCard')}</Text>
          </TouchableOpacity>
        )}
        {controller.paymentError ? (
          <Text font={'I12'} color={'red'} style={styles.paymentError}>
            {t(controller.paymentError as 'confirmOrder:paymentSelectMethod')}
          </Text>
        ) : null}
      </View>
    );
  };

  const content = (
    <ScrollView contentContainerStyle={styles.container}>
      <Text font={'I20'} style={styles.title}>
        {t('confirmOrder:title')}
      </Text>
      {renderSelectedServices()}
      {renderSelectedSpecialists()}
      {renderTotalAmount()}
      {renderGiftCertificate()}
      {renderVisitNotes()}
      {renderPaymentMethod()}
      <Button
        disabled={
          controller.needsPayment &&
          controller.selectedPaymentToken == null &&
          controller.savedPaymentMethodId == null
        }
        loading={controller.loading}
        text={
          controller.isEdit && !controller.needsPayment
            ? t('confirmOrder:edit')
            : t('confirmOrder:payNow')
        }
        onPress={controller.onContinuePressed}
      />
    </ScrollView>
  );

  if (checkoutConfig) {
    return (
      <CheckoutProvider
        config={checkoutConfig}
        paymentSession={controller.paymentSession ?? undefined}
        onTokenized={async tokenizationResult => {
          controller.onWalletTokenized(tokenizationResult.data.token);
          return {continue: true, error: null};
        }}
        onError={controller.onCheckoutError}>
        {content}
      </CheckoutProvider>
    );
  }

  return content;
};

export default ConfirmOrder;

const styles = StyleSheet.create((theme, rt) => ({
  card: {
    backgroundColor: theme.background.white,
    borderRadius: 20,
    gap: 8,
    padding: 16,
  },
  cardGreen: {
    backgroundColor: theme.background.green,
    borderRadius: 20,
    gap: 8,
    padding: 16,
  },

  cardText: {},
  cardTitle: {},
  container: {
    gap: 10,
    marginHorizontal: 16,
    paddingBottom: rt.insets.bottom + 16,
    paddingTop: rt.insets.top + 16,
  },

  dateRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  dateText: {
    color: theme.text.brownGrey,
  },
  dot: {
    backgroundColor: theme.text.brownGrey,
    borderRadius: 8,
    height: 4,
    width: 4,
  },
  giftCardButton: {
    marginTop: 8,
  },
  giftCardError: {
    marginTop: 4,
  },
  notesContainer: {
    backgroundColor: theme.background.bg,
    borderRadius: 4,
  },
  notesText: {
    minHeight: NOTES_LINE_HEIGHT,
  },
  paymentError: {
    marginTop: 4,
  },
  walletButton: {
    height: 60,
    marginVertical: 8,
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
  serviceRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  serviceText: {
    width: '75%',
  },
  slotName: {
    color: theme.text.green,
  },
  slotRow: {
    gap: 4,
    marginBottom: 8,
  },
  title: {
    color: theme.text.green,
  },
}));
