import {FC, useCallback} from 'react';
import {I18nManager, ScrollView, TouchableOpacity, View} from 'react-native';
import Clipboard from '@react-native-clipboard/clipboard';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import type {GiftCard} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {getGiftCardsRequest} from 'appRedux/thunks';
import {clearGiftCardPaymentSelection} from 'appRedux/UserDataSlice';
import {Button, Text} from 'common/components';
import {useToast} from 'context';
import dayjs from 'dayjs';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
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
    dispatch(clearGiftCardPaymentSelection());
    navigation.navigate('PurchaseGiftCard');
  }, [dispatch, navigation]);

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
      <View key={`${card.code}-${card.expiresAt}`} style={styles.card}>
        <View style={styles.cardMeta}>
          <View
            style={[styles.codeRow, I18nManager.isRTL && styles.codeRowRtl]}>
            <Text font={'I14'} color={'green'} style={styles.codeText}>
              {card.code}
            </Text>
            <TouchableOpacity
              hitSlop={{bottom: 8, left: 8, right: 8, top: 8}}
              onPress={() => onCopyCode(card.code)}
              style={styles.copyBtn}>
              <Copy />
            </TouchableOpacity>
          </View>
          {subtitle ? (
            <Text
              font={'I14'}
              color={'primary'}
              numberOfLines={4}
              style={styles.subtitle}>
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
  card: {
    backgroundColor: theme.background.white,
    borderRadius: 20,
    marginBottom: 16,
    padding: 16,
  },
  cardMeta: {
    marginBottom: 8,
  },
  codeRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  codeRowRtl: {
    flexDirection: 'row-reverse',
  },
  codeText: {
    flexShrink: 0,
  },
  subtitle: {
    marginTop: 6,
  },
  container: {
    backgroundColor: theme.background.bg,
    flex: 1,
  },
  copyBtn: {
    padding: 4,
  },
  ctaButton: {
    alignSelf: 'stretch',
    marginTop: 8,
  },
  emptyText: {
    marginBottom: 24,
    textAlign: 'center',
  },
  scrollContent: {
    paddingBottom: rt.insets.bottom + 24 + 52 + 24,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  sectionTitle: {
    marginBottom: 16,
  },
}));
