import {useCallback, useRef} from 'react';
import {Alert, ScrollView, TouchableOpacity, View} from 'react-native';
import {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import {useFocusEffect, useNavigation, useScrollToTop} from '@react-navigation/native';
import {Ticket} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {deleteTicketRequest, getTicketsRequest} from 'appRedux/thunks';
import {Button, Text} from 'common/components';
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
    Alert.alert(t('deleteConfirmTitle'), t('deleteConfirmSubtitle'), [
      {style: 'cancel', text: t('paymentMethods:no', {ns: 'paymentMethods'})},
      {
        onPress: () => dispatch(deleteTicketRequest(ticket.id)),
        style: 'destructive',
        text: t('paymentMethods:yes', {ns: 'paymentMethods'}),
      },
    ]);
  };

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

  const renderTicketCard = (ticket: Ticket) => {
    const isInProgress = ticket.status === 'in_progress';
    const isCompleted = ticket.status === 'completed';
    const textColor = getCardTextColor(ticket.status);
    const mutedColor = getCardMutedColor(ticket.status);

    return (
      <View
        key={ticket.id}
        style={[styles.ticketCard, getCardStyle(ticket.status)]}>
        <View style={styles.cardContent}>
          <Text font={'I14'} color={mutedColor}>
            {t('yourRequest')}
          </Text>
          <View style={styles.messageRow}>
            <Text font={'I14Semibold'} color={textColor}>
              "{ticket.message}"
            </Text>
            <Text font={'I14'} color={mutedColor}>
              {formatDate(ticket.createdAt)}
            </Text>
          </View>
        </View>
        <View style={styles.divider} />
        <Text font={'I14'} color={textColor}>
          {getStatusText(ticket.status)}
        </Text>
        {isCompleted && (
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => onDeleteTicket(ticket)}
            hitSlop={{bottom: 12, left: 12, right: 12, top: 12}}>
            <Delete
              stroke={
                isInProgress
                  ? '#fff'
                  : UnistylesRuntime.getTheme()?.text.brownGrey ?? '#B1A079'
              }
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
    position: 'absolute',
    right: 16,
    top: 16,
  },
  deleteIcon: {
    height: 24,
    width: 24,
  },
  divider: {
    borderTopColor: theme.background.dividerLight,
    borderTopWidth: 1,
    marginVertical: 16,
  },
  messageRow: {
    gap: 8,
  },
  primaryButton: {
    width: '100%',
  },
  secondaryButton: {
    width: '100%',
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
