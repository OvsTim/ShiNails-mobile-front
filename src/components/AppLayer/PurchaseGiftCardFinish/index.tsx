import {FC, useCallback, useEffect, useRef, useState} from 'react';
import {
  BackHandler,
  I18nManager,
  Platform,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';
import ReactNativeBlobUtil from 'react-native-blob-util';
import {viewDocument} from '@react-native-documents/viewer';
import {
  type NavigationProp,
  StackActions,
  useNavigation,
  useRoute,
  RouteProp,
} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {useAppDispatch} from 'appRedux';
import {downloadGiftCardRequest} from 'appRedux/thunks';
import {BackButton} from 'common/components';
import {Button, DialogView, Text} from 'common/components';
import {useToast} from 'context';
import type {RootStackParamList} from 'navigation/paramList';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import {screenLog} from 'utils/logging';

type InfoModal = 'terms' | 'policy' | null;

type Route = RouteProp<RootStackParamList, 'PurchaseGiftCardFinish'>;
type ShareModule = {open: (options: Record<string, unknown>) => Promise<unknown>};
type ShareRequire = ShareModule | {default?: ShareModule};

/** Plain filesystem path (react-native-share Android FileProvider only covers cache/external paths). */
const stripFileScheme = (p: string) =>
  p.startsWith('file://') ? p.slice('file://'.length) : p;

const getShareModule = (): ShareModule => {
  const share = require('react-native-share') as ShareRequire;
  const module = 'default' in share && share.default ? share.default : share;
  if (typeof module.open !== 'function') {
    throw new Error('react-native-share export does not contain open()');
  }
  return module;
};

const PurchaseGiftCardFinish: FC = () => {
  const {t} = useTranslation(['purchaseGiftCard']);
  const navigation = useNavigation<NavigationProp<RootStackParamList>>();
  const route = useRoute<Route>();
  const dispatch = useAppDispatch();
  const variant = route.params?.variant ?? 'digital';
  const externalInvoiceId = route.params?.externalInvoiceId;
  const [infoModal, setInfoModal] = useState<InfoModal>(null);
  const [shareLoading, setShareLoading] = useState(false);
  const {showToast} = useToast();
  const isPoppingToTopRef = useRef(false);

  const isDigital = variant === 'digital';

  const popToTop = useCallback(() => {
    if (isPoppingToTopRef.current) return;
    isPoppingToTopRef.current = true;
    navigation.dispatch(StackActions.popToTop());
    requestAnimationFrame(() => {
      isPoppingToTopRef.current = false;
    });
  }, [navigation]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      popToTop();
      return true;
    });
    return () => sub.remove();
  }, [popToTop]);

  useEffect(() => {
    const unsub = navigation.addListener('beforeRemove', e => {
      if (isPoppingToTopRef.current) return;
      e.preventDefault();
      popToTop();
    });
    return unsub;
  }, [navigation, popToTop]);

  useEffect(() => {
    navigation.setOptions({
      headerLeft: () => (
        <BackButton onPress={popToTop} style={{marginRight: 12}} />
      ),
    });
  }, [navigation, popToTop]);

  const onHome = () => {
    navigation.navigate('TabStack', {screen: 'Main'});
  };

  const onDownloadPdf = () => {
    if (externalInvoiceId == null || externalInvoiceId === '') return;
    screenLog.info(
      `[gift-card PDF] onDownloadPdf externalInvoiceId=${externalInvoiceId}`,
    );
    dispatch(downloadGiftCardRequest(externalInvoiceId))
      .then(unwrapResult)
      .then(filePath => {
        screenLog.info(`[gift-card PDF] local file path=${filePath}`);
        const uri = filePath.startsWith('file://')
          ? filePath
          : `file://${filePath}`;
        return viewDocument({
          uri,
          grantPermissions: 'read',
          mimeType: 'application/pdf',
        });
      })
      .then(() => {
        screenLog.info('[gift-card PDF] viewDocument finished');
      })
      .catch(err => {
        screenLog.error(
          `[gift-card PDF] download or view failed: ${err instanceof Error ? err.message : String(err)}`,
          err,
        );
        showToast(t('purchaseGiftCard:downloadError'), 'error');
      });
  };

  const onShare = async () => {
    if (externalInvoiceId == null || externalInvoiceId === '') return;
    setShareLoading(true);
    screenLog.info(
      `[gift-card PDF] onShare externalInvoiceId=${externalInvoiceId}`,
    );
    try {
      let shareModule: ShareModule;
      try {
        shareModule = getShareModule();
      } catch (err) {
        screenLog.error(
          `[gift-card PDF] RNShare is unavailable: ${err instanceof Error ? err.message : String(err)}`,
          err,
        );
        showToast(t('purchaseGiftCard:downloadError'), 'error');
        return;
      }
      const filePath = await dispatch(
        downloadGiftCardRequest(externalInvoiceId),
      ).then(unwrapResult);
      screenLog.info(`[gift-card PDF] share local path=${filePath}`);
      let pathForShare = stripFileScheme(filePath);
      if (Platform.OS === 'android') {
        const cacheCopy = `${ReactNativeBlobUtil.fs.dirs.CacheDir}/ShiNails-Gift-Certificate-${externalInvoiceId}.pdf`;
        await ReactNativeBlobUtil.fs.cp(pathForShare, cacheCopy);
        pathForShare = cacheCopy;
        screenLog.info(`[gift-card PDF] share cache copy path=${cacheCopy}`);
      }
      const url = `file://${pathForShare}`;
      await shareModule.open({
        failOnCancel: false,
        filename: 'ShiNails-Gift-Certificate.pdf',
        title: t('purchaseGiftCard:giftCard'),
        type: 'application/pdf',
        url,
      });
      screenLog.info('[gift-card PDF] Share.open finished');
    } catch (err) {
      screenLog.error(
        `[gift-card PDF] share flow failed: ${err instanceof Error ? err.message : String(err)}`,
        err,
      );
      showToast(t('purchaseGiftCard:downloadError'), 'error');
    } finally {
      setShareLoading(false);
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
              disabled={
                externalInvoiceId == null || externalInvoiceId === ''
              }
            />
            <Button
              text={t('purchaseGiftCard:share')}
              variant="outline"
              onPress={onShare}
              style={styles.secondaryButton}
              disabled={
                externalInvoiceId == null ||
                externalInvoiceId === '' ||
                shareLoading
              }
              loading={shareLoading}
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
