import {useState} from 'react';
import {
  NativeSyntheticEvent,
  ScrollView,
  TextInputContentSizeChangeEventData,
  TouchableOpacity,
  View,
} from 'react-native';
import useConfirmOrderController from 'AppLayer/ConfirmOrder/controller.tsx';
import {Button, Text, TextInput} from 'common/components';
import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';
import {useTranslation} from 'react-i18next';

dayjs.extend(duration);
import {StyleSheet} from 'react-native-unistyles';
import PencilLine from '../../../assets/svg/PencilLine.tsx';
import Plus from '../../../assets/svg/Plus.tsx';
import RadioOff from '../../../assets/svg/RadioOff.tsx';
import RadioOn from '../../../assets/svg/RadioOn.tsx';

const NOTES_LINE_HEIGHT = 20;
const NOTES_VERTICAL_PADDING = 36;
const NOTES_INITIAL_LINES = 4;
const NOTES_MIN_HEIGHT =
  NOTES_LINE_HEIGHT * NOTES_INITIAL_LINES + NOTES_VERTICAL_PADDING;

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
              onPress={controller.onSelectServices}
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
    return (
      <View style={styles.card}>
        <Text font={'I14Semibold'}>{t('confirmOrder:selectedSpecialist')}</Text>
        <Text font={'I14'}>{controller.selectedSpecialist?.name}</Text>
        <View style={styles.dateRow}>
          <Text font={'I14'} style={styles.dateText}>
            {dayjs(controller.appointmentDate).format('MMMM DD')}
          </Text>
          <View style={styles.dot} />
          <Text font={'I14'} style={styles.dateText}>
            {dayjs(controller.appointmentDate).format('HH:mm')}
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
      </View>
    );
  };

  const renderTotalAmount = () => {
    const hasDiscount = controller.giftDiscount > 0;
    return (
      <View style={styles.card}>
        <Text font={'I14Semibold'}>{t('confirmOrder:totalAmount')}</Text>
        <View style={styles.serviceRow}>
          <Text font={'I14'}>
            {t('confirmOrder:services') +
              ': ' +
              controller.selectedServices?.length}
          </Text>
          <Text font={'I14'}>
            {controller.selectedServices
              ? t('confirmOrder:sar') + ' ' + controller.subtotal
              : ''}
          </Text>
        </View>
        {hasDiscount ? (
          <>
            <View style={styles.serviceRow}>
              <Text font={'I14'}>{t('confirmOrder:giftCardDiscount')}</Text>
              <Text font={'I14'}>
                {'-' + t('confirmOrder:sar') + ' ' + controller.giftDiscount}
              </Text>
            </View>
            <View style={styles.serviceRow}>
              <Text font={'I14Semibold'}>{t('confirmOrder:total')}</Text>
              <Text font={'I14Semibold'}>
                {t('confirmOrder:sar') + ' ' + controller.effectiveTotal}
              </Text>
            </View>
          </>
        ) : null}
        <View style={styles.serviceRow}>
          <Text font={'I14'}>{t('confirmOrder:totalTime')}</Text>
          <Text font={'I14'}>
            {controller.selectedServices
              ? (() => {
                  const totalMinutes = controller.selectedServices
                    .map(it => it.duration)
                    .reduce((a, c) => a + c, 0);
                  const d = dayjs.duration(totalMinutes, 'minutes');
                  const hours = d.hours();
                  const minutes = d.minutes();
                  if (hours > 0 && minutes > 0)
                    return `${hours} ${t('confirmOrder:hours')} ${minutes} ${t(
                      'confirmOrder:minutes',
                    )}`;
                  if (hours > 0) return `${hours} ${t('confirmOrder:hours')}`;
                  return `${minutes} ${t('confirmOrder:minutes')}`;
                })()
              : ''}
          </Text>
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
              {card.code.length >= 4
                ? ' •••' + card.code.slice(-4)
                : ''}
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
    return (
      <View style={styles.card}>
        <Text font={'I14Semibold'}>{t('confirmOrder:paymentMethod')}</Text>
        <TouchableOpacity
          onPress={() => controller.setActiveIndex(0)}
          style={styles.paymentRow}>
          {controller.activeIndex === 0 ? <RadioOn /> : <RadioOff />}
          <Text font={'I14'}>{t('confirmOrder:paymentMethod1')}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => controller.setActiveIndex(1)}
          style={styles.paymentRow}>
          {controller.activeIndex === 1 ? <RadioOn /> : <RadioOff />}

          <Text font={'I14'}>{t('confirmOrder:paymentMethod2')}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => controller.setActiveIndex(2)}
          style={styles.paymentRow}>
          {controller.activeIndex === 2 ? <RadioOn /> : <RadioOff />}
          <Text font={'I14'}>{t('confirmOrder:paymentMethod3')}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => controller.setActiveIndex(3)}
          style={styles.paymentRow}>
          {controller.activeIndex === 3 ? <RadioOn /> : <RadioOff />}
          <Text font={'I14'}>{t('confirmOrder:paymentMethod4')}</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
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
        loading={controller.loading}
        text={t('confirmOrder:payNow')}
        onPress={controller.onContinuePressed}
      />
    </ScrollView>
  );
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
  title: {
    color: theme.text.green,
  },
}));
