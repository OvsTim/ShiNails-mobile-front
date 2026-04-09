import {useCallback, useRef, useState} from 'react';
import {I18nManager, ScrollView, TouchableOpacity, View} from 'react-native';
import {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import {
  useFocusEffect,
  useNavigation,
  useScrollToTop,
} from '@react-navigation/native';
import {Ticket} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {deleteTicketRequest, getTicketsRequest} from 'appRedux/thunks';
import {Button, DialogView, Text} from 'common/components';
import dayjs from 'dayjs';
import TabHint from 'navigation/TabHint.tsx';
import {useTranslation} from 'react-i18next';
import {StyleSheet, UnistylesRuntime} from 'react-native-unistyles';
import Delete from '../../../assets/svg/Delete.tsx';

const Support: React.FC<BottomTabScreenProps<{}>> = () => {
  const {t} = useTranslation(['support']);
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const scrollRef = useRef<ScrollView>(null);
  useScrollToTop(scrollRef);
  const tickets = useAppSelector(state => state.data.tickets ?? []);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [ticketToDelete, setTicketToDelete] = useState<Ticket | null>(null);
  const sortedTickets = [...tickets].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );

  useFocusEffect(
    useCallback(() => {
      dispatch(getTicketsRequest());
    }, [dispatch]),
  );

  const onNewRequest = () => {
    navigation.navigate('CreateTicket');
  };

  const onReturnToAccount = () => {
    navigation.navigate('TabStack', {screen: 'Profile'});
  };

  const onDeleteTicket = (ticket: Ticket) => {
    setTicketToDelete(ticket);
    setDeleteModalVisible(true);
  };

  const onConfirmDelete = useCallback(() => {
    if (!ticketToDelete) return;
    const deletingTicket = ticketToDelete;
    setDeleteModalVisible(false);
    setTicketToDelete(null);
    dispatch(deleteTicketRequest(deletingTicket.id));
  }, [dispatch, ticketToDelete]);

  const onCancelDelete = useCallback(() => {
    setDeleteModalVisible(false);
    setTicketToDelete(null);
  }, []);

  const formatDate = (dateStr: string) => {
    return dayjs(dateStr).format('h:mm A, MMMM D');
  };

  const getStatusText = (status: Ticket['status']) => {
    switch (status) {
      case 'new':
        return t('sendingRequest');
      case 'in_progress':
        return t('requestReceived');
      case 'completed':
        return t('requestResolvedCanDelete');
      default:
        return '';
    }
  };

  const getCardStyle = (status: Ticket['status']) => {
    switch (status) {
      case 'new':
        return styles.cardWhite;
      case 'in_progress':
        return styles.cardGreen;
      case 'completed':
        return styles.cardBeige;
      default:
        return styles.cardWhite;
    }
  };

  const getCardTextColor = (status: Ticket['status']) => {
    if (status === 'in_progress') return 'white';
    return 'black';
  };

  const getCardMutedColor = (status: Ticket['status']) => {
    if (status === 'in_progress') return 'white';
    return 'brownGrey';
  };

  const getMutedTextStyle = (status: Ticket['status']) => {
    if (status === 'in_progress' || status === 'completed') {
      return styles.mutedText;
    }

    return undefined;
  };

  const getDividerStyle = (status: Ticket['status']) => {
    switch (status) {
      case 'in_progress':
        return styles.dividerInProgress;
      case 'completed':
        return styles.dividerCompleted;
      case 'new':
      default:
        return styles.dividerNew;
    }
  };

  const getStatusTextStyle = (status: Ticket['status']) => {
    if (status !== 'completed') return undefined;
    return I18nManager.isRTL
      ? [styles.statusTextWithDeleteIcon, styles.statusTextWithDeleteIconRtl]
      : [styles.statusTextWithDeleteIcon, styles.statusTextWithDeleteIconLtr];
  };

  const renderTicketCard = (ticket: Ticket) => {
    const isCompleted = ticket.status === 'completed';
    const textColor = getCardTextColor(ticket.status);
    const mutedColor = getCardMutedColor(ticket.status);
    const mutedTextStyle = getMutedTextStyle(ticket.status);
    const rtlTextStyle = I18nManager.isRTL ? styles.rtlText : undefined;
    const statusTextStyle = getStatusTextStyle(ticket.status);

    return (
      <View
        key={ticket.id}
        style={[styles.ticketCard, getCardStyle(ticket.status)]}>
        <View style={styles.cardContent}>
          <Text
            font={'I14'}
            color={mutedColor}
            style={[mutedTextStyle, rtlTextStyle]}>
            {t('yourRequest')}
          </Text>
          <View style={styles.messageRow}>
            <Text font={'I14Semibold'} color={textColor} style={rtlTextStyle}>
              "{ticket.message}"
            </Text>
            <Text
              font={'I14'}
              color={mutedColor}
              style={[mutedTextStyle, rtlTextStyle]}>
              {formatDate(ticket.createdAt)}
            </Text>
          </View>
        </View>
        <View style={[styles.divider, getDividerStyle(ticket.status)]} />
        <Text
          font={'I14'}
          color={textColor}
          style={[rtlTextStyle, statusTextStyle]}>
          {getStatusText(ticket.status)}
        </Text>
        {isCompleted && (
          <TouchableOpacity
            style={[
              styles.deleteButton,
              I18nManager.isRTL
                ? styles.deleteButtonRtl
                : styles.deleteButtonLtr,
            ]}
            onPress={() => onDeleteTicket(ticket)}
            hitSlop={{bottom: 12, left: 12, right: 12, top: 12}}>
            <Delete
              stroke={UnistylesRuntime.getTheme()?.text.brownGrey ?? '#B1A079'}
              strokeOpacity={1}
              style={styles.deleteIcon}
            />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled">
        <Text style={styles.title} font={'I20'}>
          {t('needAssistance')}
        </Text>
        <Text style={styles.subtitle} font={'I14'} color={'brownGrey'}>
          {t('supportSubtitle')}
        </Text>

        {sortedTickets.length > 0 && (
          <View style={styles.cardsContainer}>
            {sortedTickets.map(renderTicketCard)}
          </View>
        )}

        <View style={styles.buttonsRow}>
          <Button
            variant="filled"
            text={t('returnToMyAccount')}
            onPress={onReturnToAccount}
            containerStyle={styles.primaryButton}
          />
          <Button
            variant="outline"
            text={t('newRequest')}
            onPress={onNewRequest}
            containerStyle={styles.secondaryButton}
          />
        </View>
      </ScrollView>
      <DialogView
        isVisible={deleteModalVisible}
        modalStyle={{}}
        onBackButtonPress={onCancelDelete}
        onBackdropPress={onCancelDelete}
        onSwipeComplete={onCancelDelete}
        onModalHide={onCancelDelete}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle} font={'I20'} color={'green'}>
            {t('deleteConfirmTitle')}
          </Text>
          <Text style={styles.modalSubtitle} font={'I14'} color={'brownGrey'}>
            {t('deleteConfirmSubtitle')}
          </Text>
          <View style={styles.modalButtons}>
            <Button
              onPress={onConfirmDelete}
              style={styles.modalButton}
              variant="outline"
              text={t('paymentMethods:yes', {ns: 'paymentMethods'})}
            />
            <Button
              onPress={onCancelDelete}
              style={styles.modalButton}
              variant="outline"
              text={t('paymentMethods:no', {ns: 'paymentMethods'})}
            />
          </View>
        </View>
      </DialogView>
      <TabHint index={3} />
    </>
  );
};

export default Support;

const styles = StyleSheet.create((theme, rt) => ({
  buttonsRow: {
    gap: 12,
    marginTop: 24,
    paddingHorizontal: 16,
  },
  cardBeige: {
    backgroundColor: '#F1F0E3',
  },
  cardContent: {
    gap: 8,
  },
  cardGreen: {
    backgroundColor: theme.background.green,
  },
  cardWhite: {
    backgroundColor: theme.background.white,
  },
  cardsContainer: {
    gap: 16,
    marginTop: 16,
    paddingHorizontal: 16,
  },
  container: {
    flexGrow: 1,
    paddingBottom: 100 + rt.insets.bottom,
    paddingTop: 60,
  },
  deleteButton: {
    bottom: 16,
    position: 'absolute',
  },
  deleteButtonLtr: {
    right: 16,
  },
  deleteButtonRtl: {
    left: 16,
  },
  deleteIcon: {
    height: 24,
    width: 24,
  },
  divider: {
    borderTopWidth: 1,
    marginVertical: 16,
  },
  dividerCompleted: {
    borderTopColor: '#D5C5A1',
  },
  dividerInProgress: {
    borderTopColor: '#FFFFFF29',
  },
  dividerNew: {
    borderTopColor: theme.background.dividerLight,
  },
  messageRow: {
    gap: 8,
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
  mutedText: {
    opacity: 0.54,
  },
  primaryButton: {
    width: '100%',
  },
  rtlText: {
    textAlign: 'right',
  },
  secondaryButton: {
    width: '100%',
  },
  statusTextWithDeleteIcon: {
    width: '100%',
  },
  statusTextWithDeleteIconLtr: {
    paddingRight: 40,
  },
  statusTextWithDeleteIconRtl: {
    paddingLeft: 40,
  },
  subtitle: {
    marginTop: 12,
    paddingHorizontal: 16,
  },
  ticketCard: {
    borderRadius: 20,
    gap: 16,
    padding: 16,
  },
  title: {
    color: theme.text.green,
    paddingHorizontal: 16,
  },
}));
