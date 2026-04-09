import {FC, useCallback, useState} from 'react';
import {I18nManager, FlatList, TouchableOpacity, View} from 'react-native';
import {StaticScreenProps} from '@react-navigation/core';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import type {Payment} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {
  deleteUserPaymentsRequest,
  getUserProfileRequest,
} from 'appRedux/thunks';
import {Button, DialogView, Text} from 'common/components';
import {RootStackParamList} from 'navigation/Navigator';
import {useTranslation} from 'react-i18next';
import {PaymentIcon} from 'react-native-payment-icons';
import {StyleSheet, UnistylesRuntime} from 'react-native-unistyles';
import {getCardIconType} from 'utils/paymentIcons';
import Delete from '../../../assets/svg/Delete.tsx';

type Props = StaticScreenProps<RootStackParamList['PaymentMethods']>;

const PaymentMethods: FC<Props> = ({route}) => {
  const {t} = useTranslation(['paymentMethods']);
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const payments = useAppSelector(state => state.data.payments);
  const data = payments ?? [];
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [paymentToDelete, setPaymentToDelete] = useState<Payment | null>(null);
  const highlightPaymentMethodId = route.params?.highlightPaymentMethodId;

  useFocusEffect(
    useCallback(() => {
      dispatch(getUserProfileRequest());
      return () => {
        navigation?.setParams?.({highlightPaymentMethodId: undefined});
      };
    }, [dispatch, navigation]),
  );

  const onAddPaymentMethod = useCallback(() => {
    navigation.navigate('AddPaymentMethod', {fromPaymentMethods: true});
  }, [navigation]);

  const onDeletePress = useCallback((item: Payment) => {
    setPaymentToDelete(item);
    setDeleteModalVisible(true);
  }, []);

  const onConfirmDelete = useCallback(() => {
    if (!paymentToDelete) return;
    setDeleteModalVisible(false);
    setPaymentToDelete(null);
    dispatch(deleteUserPaymentsRequest(paymentToDelete.id)).then(() => {
      dispatch(getUserProfileRequest());
    });
  }, [dispatch, paymentToDelete]);

  const onCancelDelete = useCallback(() => {
    setDeleteModalVisible(false);
    setPaymentToDelete(null);
  }, []);

  const renderItem = useCallback(
    ({item}: {item: Payment}) => {
      const showSelectedDot =
        item.isDefault || item.id === highlightPaymentMethodId;
      return (
        <View style={styles.card}>
          <View style={styles.cardContent}>
            <View style={styles.cardRow}>
              <View style={styles.cardLeft}>
                <View
                  style={[
                    styles.paymentDot,
                    showSelectedDot && styles.paymentDotSelected,
                  ]}
                />
                <PaymentIcon
                  type={getCardIconType(item.type)}
                  width={40}
                  height={26}
                />
                <Text font={'I14Semibold'} color={'black'}>
                  {item.type || t('paymentMethods:bankCard')}
                </Text>
              </View>
              <TouchableOpacity
                hitSlop={{bottom: 12, left: 12, right: 12, top: 12}}
                onPress={() => onDeletePress(item)}
                activeOpacity={0.7}>
                <Delete
                  stroke={
                    UnistylesRuntime.getTheme()?.text.brownGrey ?? '#B1A079'
                  }
                  strokeOpacity={1}
                  style={[
                    styles.deleteIcon,
                    I18nManager.isRTL && styles.deleteIconRtl,
                  ]}
                />
              </TouchableOpacity>
            </View>
            <Text font={'I14'} color={'brownGrey'}>
              *{item.lastFour}
            </Text>
          </View>
        </View>
      );
    },
    [highlightPaymentMethodId, onDeletePress, t],
  );

  const listEmptyComponent = useCallback(
    () => (
      <View style={styles.emptyState}>
        <Text font={'I20'} style={styles.emptyTitle}>
          {t('paymentMethods:emptySubtitle')}
        </Text>
        <Button
          text={t('paymentMethods:addPaymentMethod')}
          onPress={onAddPaymentMethod}
          style={styles.emptyButton}
        />
      </View>
    ),
    [onAddPaymentMethod, t],
  );

  const listFooterComponent = useCallback(() => {
    if (data.length === 0) return null;
    return (
      <Button
        variant="outline"
        text={t('paymentMethods:addPaymentMethod')}
        onPress={onAddPaymentMethod}
        style={styles.addButton}
      />
    );
  }, [data.length, onAddPaymentMethod, t]);

  const keyExtractor = useCallback((item: Payment) => String(item.id), []);

  return (
    <View style={styles.root}>
      <FlatList
        data={data}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ListEmptyComponent={listEmptyComponent}
        ListFooterComponent={listFooterComponent}
        contentContainerStyle={[
          styles.content,
          data.length === 0 && styles.contentEmpty,
        ]}
        showsVerticalScrollIndicator={false}
      />
      <DialogView
        isVisible={deleteModalVisible}
        modalStyle={{}}
        onBackButtonPress={onCancelDelete}
        onBackdropPress={onCancelDelete}
        onSwipeComplete={onCancelDelete}
        onModalHide={onCancelDelete}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle} font={'I20'} color={'green'}>
            {t('paymentMethods:deleteConfirmTitle')}
          </Text>
          <Text style={styles.modalSubtitle} font={'I14'} color={'brownGrey'}>
            {t('paymentMethods:deleteConfirmSubtitle')}
          </Text>
          <View style={styles.modalButtons}>
            <Button
              onPress={onConfirmDelete}
              style={styles.modalButton}
              variant="outline"
              text={t('paymentMethods:yes')}
            />
            <Button
              onPress={onCancelDelete}
              style={styles.modalButton}
              variant="outline"
              text={t('paymentMethods:no')}
            />
          </View>
        </View>
      </DialogView>
    </View>
  );
};

export default PaymentMethods;

const styles = StyleSheet.create((theme, rt) => ({
  addButton: {
    alignSelf: 'stretch',
    marginBottom: 24,
  },
  card: {
    backgroundColor: theme.background.white,
    borderRadius: 20,
    marginBottom: 12,
    padding: 16,
  },
  cardContent: {
    gap: 4,
  },
  cardLeft: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: 8,
  },
  cardRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  content: {
    flexGrow: 1,
    paddingBottom: 100 + rt.insets.bottom,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  contentEmpty: {
    flexGrow: 1,
    minHeight: rt.screen.height - 150,
  },
  deleteIcon: {
    opacity: 0.8,
  },
  deleteIconRtl: {
    transform: [{scaleX: -1}],
  },
  emptyButton: {
    alignSelf: 'stretch',
  },
  emptyState: {
    alignItems: 'center',
    flex: 1,
    gap: 20,
    justifyContent: 'center',
  },
  emptyTitle: {
    color: theme.text.green,
    marginHorizontal: 50,
    textAlign: 'center',
  },
  modalButton: {
    flex: 1,
  },
  modalButtons: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    gap: 10,
  },
  modalContainer: {
    alignItems: 'center',
    backgroundColor: theme.background.white,
    borderRadius: 20,
    gap: 16,
    padding: 16,
    width: rt.screen.width - 32,
  },
  modalSubtitle: {
    textAlign: 'center',
  },
  modalTitle: {
    textAlign: 'center',
  },
  paymentDot: {
    backgroundColor: theme.text.brownGrey,
    borderRadius: 8,
    height: 4,
    width: 4,
  },
  paymentDotSelected: {
    backgroundColor: theme.text.green,
  },
  root: {
    backgroundColor: theme.background.bg,
    flex: 1,
  },
}));
