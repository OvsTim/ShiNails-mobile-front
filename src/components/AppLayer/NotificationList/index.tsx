import {useCallback} from 'react';
import {FlatList, ListRenderItem, View} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import type {NotificationType} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {getUserNotificationsRequest} from 'appRedux/thunks';
import {Text, Button} from 'common/components';
import {allServicesClearEditFlowParams} from 'navigation/paramList';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';

const NotificationList = () => {
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const list = useAppSelector(state => state.data.notifications ?? []);
  const {t} = useTranslation(['notifications']);

  useFocusEffect(
    useCallback(() => {
      dispatch(getUserNotificationsRequest());
    }, [dispatch]),
  );

  const handleReview = (item: NotificationType) => {
    if (item.appointmentId && item.specialistId) {
      navigation.navigate('LeaveFeedback', {
        appointmentId: item.appointmentId,
        specialistId: item.specialistId,
      });
    }
  };

  const handleRepeat = (_item: NotificationType) => {
    // Navigate to History or AllServices
    navigation.navigate('AllServices', {
      categoryId: undefined,
      ...allServicesClearEditFlowParams,
    });
  };

  const renderItem: ListRenderItem<NotificationType> = ({item}) => {
    if (item.type === 'upcoming') {
      return (
        <View style={styles.upcomingCard}>
          <Text font={'I14Semibold'} style={styles.upcomingTitle}>
            {item.title}
          </Text>
          <Text font={'I14'} style={styles.upcomingBody}>
            {item.body}
          </Text>
        </View>
      );
    }

    if (item.type === 'review') {
      return (
        <View style={styles.card}>
          <Text font={'I14Semibold'} style={styles.title}>
            {item.title}
          </Text>
          <Text font={'I14'} style={styles.body}>
            {item.body}
          </Text>
          <Button
            onPress={() => handleReview(item)}
            style={styles.actionBtnWrapper}
            containerStyle={styles.actionBtnContainer}
            text={t('notifications:leaveReview', 'Leave a Review')}
          />
        </View>
      );
    }

    if (item.type === 'promo') {
      return (
        <View style={styles.card}>
          <Text font={'I14Semibold'} style={styles.title}>
            {item.title}
          </Text>
          <Text font={'I14'} style={styles.body}>
            {item.body}
          </Text>
          <Button
            onPress={() => handleRepeat(item)}
            style={styles.actionBtnWrapper}
            containerStyle={styles.actionBtnContainer}
            text={t('notifications:bookNow', 'Repeat Appointment')}
          />
        </View>
      );
    }

    return null;
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text font={'I14'} color={'brownGrey'} style={styles.emptyText}>
        {t('notifications:empty', 'No notifications yet')}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={list}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={[
          styles.listContent,
          list.length === 0 && styles.emptyList,
        ]}
      />
    </View>
  );
};

export default NotificationList;

const styles = StyleSheet.create((theme, rt) => ({
  actionBtnContainer: {
    height: 40,
    width: '100%',
  },
  actionBtnWrapper: {
    marginTop: 16,
    width: '100%',
  },
  body: {
    color: theme.text.brownGrey,
    marginTop: 8,
  },
  card: {
    backgroundColor: theme.background.white,
    borderRadius: 20,
    marginBottom: 12,
    padding: 16,
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  emptyContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  emptyList: {
    flexGrow: 1,
  },
  emptyText: {
    textAlign: 'center',
  },
  listContent: {
    paddingBottom: rt.insets.bottom + 24,
    paddingTop: 16,
  },
  title: {
    color: theme.text.green,
  },
  upcomingBody: {
    color: theme.background.white,
    marginTop: 8,
    opacity: 0.8,
  },
  upcomingCard: {
    backgroundColor: theme.background.green,
    borderRadius: 20,
    marginBottom: 12,
    padding: 16,
  },
  upcomingTitle: {
    color: theme.background.white,
  },
}));
