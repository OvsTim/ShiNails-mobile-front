import {FC} from 'react';
import {View} from 'react-native';
import {useNavigation, useRoute, RouteProp} from '@react-navigation/native';
import {Button, Text} from 'common/components';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import type {RootStackParamList} from 'navigation/paramList';

type Route = RouteProp<RootStackParamList, 'PurchaseGiftCardFinish'>;

const PurchaseGiftCardFinish: FC = () => {
  const {t} = useTranslation(['purchaseGiftCard']);
  const navigation = useNavigation();
  const route = useRoute<Route>();
  const variant = route.params?.variant ?? 'digital';
  const giftCardId = route.params?.giftCardId;
  const giftCardCode = route.params?.giftCardCode;

  const isDigital = variant === 'digital';

  const onHome = () => {
    navigation.navigate('TabStack', {screen: 'Main'});
  };

  const onDownloadPdf = () => {
    // TODO: trigger PDF download when implemented
  };

  const onShare = () => {
    // TODO: share when implemented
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
          <Text font={'I14'} color={'green'} style={styles.link}>
            {t('purchaseGiftCard:termsOfUse')}
          </Text>
          <Text font={'I14'} color={'green'} style={styles.link}>
            {t('purchaseGiftCard:returnPolicy')}
          </Text>
        </View>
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
