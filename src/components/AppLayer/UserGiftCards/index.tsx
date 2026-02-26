import {FC, useCallback} from 'react';
import {
  I18nManager,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import Clipboard from '@react-native-clipboard/clipboard';
import type {GiftCard} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {getGiftCardsRequest} from 'appRedux/thunks';
import {Button, Text} from 'common/components';
import {useToast} from 'context';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import dayjs from 'dayjs';
import Copy from '../../../assets/svg/Copy.tsx';

const UserGiftCards: FC = () => {
  const {t} = useTranslation(['userGiftCards']);
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const {showToast} = useToast();
  const giftCards = useAppSelector(state => state.data.giftCards ?? []);

  useFocusEffect(
    useCallback(() => {
      dispatch(getGiftCardsRequest());
    }, [dispatch]),
  );

  const onCopyCode = useCallback(
    (code: string) => {
      Clipboard.setString(code);
      showToast(t('userGiftCards:codeCopied'), 'success');
    },
    [showToast, t],
  );

  const onPurchaseGiftCard = useCallback(() => {
    navigation.navigate('PurchaseGiftCard');
  }, [navigation]);

  const getSubtitleByValueType = (card: GiftCard): string => {
    if (card.valueType === 'amount') {
      return card.balance != null && card.balance !== ''
        ? `SAR ${card.balance}`
        : '';
    }
    if (card.valueType === 'service') {
      return card.serviceName ?? '';
    }
    return '';
  };

  const renderCard = (card: GiftCard) => {
    const subtitle = getSubtitleByValueType(card);
    const expiryDate = dayjs(card.expiresAt).format('MMMM D, YYYY');

    return (
      <View
        key={`${card.code}-${card.expiresAt}`}
        style={[styles.card, I18nManager.isRTL && styles.cardRtl]}>
        <View style={[styles.cardRow1, I18nManager.isRTL && styles.cardRow1Rtl]}>
          <View style={styles.codeRow}>
            <Text font={'I14'} color={'green'} style={styles.codeText}>
              {card.code}
            </Text>
            <TouchableOpacity
              hitSlop={{top: 8, bottom: 8, left: 8, right: 8}}
              onPress={() => onCopyCode(card.code)}
              style={styles.copyBtn}>
              <Copy />
            </TouchableOpacity>
          </View>
          {subtitle ? (
            <Text font={'I14'} color={'primary'} numberOfLines={1}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        <Text font={'I14'} color={'brownGrey'}>
          {t('userGiftCards:untilDate', {date: expiryDate})}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <Text font={'I14'} color={'brownGrey'} style={styles.sectionTitle}>
          {t('userGiftCards:myCards')}
        </Text>
        {giftCards.length === 0 ? (
          <Text font={'I14'} color={'brownGrey'} style={styles.emptyText}>
            {t('userGiftCards:empty')}
          </Text>
        ) : (
          giftCards.map(renderCard)
        )}
        <Button
          containerStyle={styles.ctaButton}
          text={t('userGiftCards:purchaseGiftCard')}
          variant="outline"
          onPress={onPurchaseGiftCard}
        />
      </ScrollView>
    </View>
  );
};

export default UserGiftCards;

const styles = StyleSheet.create((theme, rt) => ({
  container: {
    flex: 1,
    backgroundColor: theme.background.bg,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: rt.insets.bottom + 24 + 52 + 24,
  },
  sectionTitle: {
    marginBottom: 16,
  },
  emptyText: {
    marginBottom: 24,
    textAlign: 'center',
  },
  card: {
    backgroundColor: theme.background.white,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
  },
  cardRtl: {
    alignItems: 'flex-end',
  },
  cardRow1: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  cardRow1Rtl: {
    flexDirection: 'row-reverse',
  },
  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  codeText: {
    flexShrink: 0,
  },
  copyBtn: {
    padding: 4,
  },
  ctaButton: {
    marginTop: 8,
    alignSelf: 'stretch',
  },
}));
