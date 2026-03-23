import {viewDocument} from '@react-native-documents/viewer';
import {FC, useCallback, useEffect, useState} from 'react';
import {
  BackHandler,
  I18nManager,
  Share,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  type NavigationProp,
  StackActions,
  useNavigation,
  useRoute,
  RouteProp,
} from '@react-navigation/native';
import {BackButton} from 'common/components';
import {unwrapResult} from '@reduxjs/toolkit';
import {useAppDispatch} from 'appRedux';
import {downloadGiftCardRequest} from 'appRedux/thunks';
import {Button, DialogView, Text} from 'common/components';
import {useToast} from 'context';
import type {RootStackParamList} from 'navigation/paramList';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';

type InfoModal = 'terms' | 'policy' | null;

type Route = RouteProp<RootStackParamList, 'PurchaseGiftCardFinish'>;

const PurchaseGiftCardFinish: FC = () => {
  const {t} = useTranslation(['purchaseGiftCard']);
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const route = useRoute<Route>();
  const dispatch = useAppDispatch();
  const variant = route.params?.variant ?? 'digital';
  const giftCardId = route.params?.giftCardId;
  const giftCardCode = route.params?.giftCardCode;
  const [infoModal, setInfoModal] = useState<InfoModal>(null);
  const {showToast} = useToast();

  const isDigital = variant === 'digital';

  const goBackToBeforeGiftCard = useCallback(() => {
    const state = navigation.getState();
    if (!state) {
      navigation.goBack();
      return;
    }
    // Pop until we're at the screen that opens PurchaseGiftCard (i.e. pop
    // PurchaseGiftCardFinish + PaymentConfirmationWebView + PurchaseGiftCard).
    const canPop = state.routes.length - 1;
    const popCount = Math.min(3, canPop);
    if (popCount > 0) {
      navigation.dispatch(StackActions.pop(popCount));
    } else {
      navigation.goBack();
    }
  }, [navigation]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      goBackToBeforeGiftCard();
      return true;
    });
    return () => sub.remove();
  }, [goBackToBeforeGiftCard]);

  useEffect(() => {
    navigation.setOptions({
      headerLeft: () => (
        <BackButton
          onPress={goBackToBeforeGiftCard}
          style={{marginRight: 12}}
        />
      ),
    });
  }, [navigation, goBackToBeforeGiftCard]);

  const onHome = () => {
    navigation.navigate('TabStack', {screen: 'Main'});
  };

  const onDownloadPdf = () => {
    if (giftCardId == null) return;
    dispatch(downloadGiftCardRequest(giftCardId))
      .then(unwrapResult)
      .then(filePath => {
        const uri = filePath.startsWith('file://') ? filePath : `file://${filePath}`;
        return viewDocument({
          grantPermissions: 'read',
          mimeType: 'application/pdf',
          uri,
        });
      })
      .catch(() => {
        showToast(t('purchaseGiftCard:downloadError'), 'error');
      });
  };

  const onShare = async () => {
    const message = t('purchaseGiftCard:shareMessage', {
      code: giftCardCode ?? '',
    });
    try {
      await Share.share({
        message,
        title: t('purchaseGiftCard:giftCard'),
      });
    } catch (e) {
      console.log('error', e);
      // User cancelled or share failed
    }
  };

  if (isDigital) {
    return (
      <View style={styles.root}>
        <View style={styles.content}>
          <Text font={'I20'} color={'green'} style={styles.title}>
            {t('purchaseGiftCard:readyTitle')}
          </Text>
          <Text font={'I14'} color={'brownGrey'} style={styles.subtitle}>
            {t('purchaseGiftCard:readySubtitle')}
          </Text>
          <View style={styles.buttons}>
            <Button
              text={t('purchaseGiftCard:downloadPdf')}
              onPress={onDownloadPdf}
              style={styles.primaryButton}
            />
            <Button
              text={t('purchaseGiftCard:share')}
              variant="outline"
              onPress={onShare}
              style={styles.secondaryButton}
            />
          </View>
        </View>
        <View style={styles.card}>
          <Text font={'I14Semibold'} color={'black'} style={styles.cardTitle}>
            {t('purchaseGiftCard:giftCard')}
          </Text>
          <View style={styles.cardRow}>
            <Text font={'I14'} color={'brownGrey'}>
              {t('purchaseGiftCard:typeLabel')}
            </Text>
            <Text font={'I14'} color={'black'}>
              {t('purchaseGiftCard:digital')}
            </Text>
          </View>
          <View style={styles.cardRow}>
            <Text font={'I14'} color={'brownGrey'}>
              {t('purchaseGiftCard:validityPeriod')}
            </Text>
            <Text font={'I14'} color={'black'}>
              {t('purchaseGiftCard:validityValue')}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => setInfoModal('terms')}
            activeOpacity={0.7}>
            <Text font={'I14'} color={'green'} style={styles.link}>
              {t('purchaseGiftCard:termsOfUse')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setInfoModal('policy')}
            activeOpacity={0.7}>
            <Text font={'I14'} color={'green'} style={styles.link}>
              {t('purchaseGiftCard:returnPolicy')}
            </Text>
          </TouchableOpacity>
        </View>
        <DialogView
          isVisible={infoModal !== null}
          modalStyle={styles.modalWrapper}
          onBackButtonPress={() => setInfoModal(null)}
          onBackdropPress={() => setInfoModal(null)}
          onSwipeComplete={() => setInfoModal(null)}
          onModalHide={() => setInfoModal(null)}>
          <View style={styles.modalCard}>
            <Text font={'I20'} color={'green'} style={styles.modalTitle}>
              {infoModal === 'terms'
                ? t('purchaseGiftCard:termsOfUse')
                : t('purchaseGiftCard:returnPolicyModalTitle')}
            </Text>
            <ScrollView
              style={styles.modalScroll}
              contentContainerStyle={styles.modalScrollContent}
              showsVerticalScrollIndicator={false}>
              <Text
                font={'I12'}
                color={'black'}
                style={[
                  styles.modalBody,
                  {textAlign: I18nManager.isRTL ? 'right' : 'left'},
                ]}>
                {infoModal === 'terms'
                  ? t('purchaseGiftCard:termsOfUseBody')
                  : t('purchaseGiftCard:returnPolicyBody')}
              </Text>
            </ScrollView>
            <Button
              text={t('purchaseGiftCard:modalOk')}
              onPress={() => setInfoModal(null)}
              style={styles.modalButton}
            />
          </View>
        </DialogView>
      </View>
    );
  }

  // Physical
  return (
    <View style={styles.root}>
      <View style={styles.content}>
        <Text font={'I20'} color={'green'} style={styles.title}>
          {t('purchaseGiftCard:successTitle')}
        </Text>
        <Text font={'I14'} color={'brownGrey'} style={styles.subtitle}>
          {t('purchaseGiftCard:successSubtitle')}
        </Text>
        <Button
          text={t('purchaseGiftCard:home')}
          onPress={onHome}
          style={styles.primaryButton}
        />
      </View>
    </View>
  );
};

export default PurchaseGiftCardFinish;

const styles = StyleSheet.create((theme, rt) => ({
  buttons: {
    gap: 10,
    width: '100%',
  },
  card: {
    backgroundColor: theme.background.white,
    borderRadius: 20,
    gap: 8,
    marginHorizontal: 16,
    marginTop: 24,
    padding: 16,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardTitle: {
    marginBottom: 0,
  },
  content: {
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 16,
    marginTop: 80,
  },
  link: {
    marginTop: 4,
  },
  modalBody: {
    lineHeight: 16.8,
  },
  modalButton: {
    alignSelf: 'stretch',
  },
  modalCard: {
    alignItems: 'center',
    backgroundColor: theme.background.white,
    borderRadius: 20,
    gap: 16,
    maxWidth: 328,
    padding: 16,
    width: rt.screen.width - 32,
  },
  modalScroll: {
    maxHeight: 240,
    width: '100%',
  },
  modalScrollContent: {
    paddingBottom: 8 + rt.insets.bottom,
  },
  modalTitle: {
    textAlign: 'center',
  },
  modalWrapper: {
    paddingHorizontal: 16,
  },
  primaryButton: {
    alignSelf: 'stretch',
  },
  root: {
    backgroundColor: theme.background.bg,
    flex: 1,
  },
  secondaryButton: {
    alignSelf: 'stretch',
  },
  subtitle: {
    textAlign: 'center',
  },
  title: {
    textAlign: 'center',
  },
}));
