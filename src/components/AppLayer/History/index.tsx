import {useCallback, useMemo} from 'react';
import {FlatList, ListRenderItem, View} from 'react-native';
import {useFocusEffect} from '@react-navigation/native';
import type {HistoryOrder} from 'api/types';
import {historyToCurrentOrder} from 'AppLayer/History/adapters';
import HistoryCancelledCard from 'AppLayer/History/HistoryCancelledCard.tsx';
import HistoryCompletedCard from 'AppLayer/History/HistoryCompletedCard.tsx';
import HistoryInProgressCard from 'AppLayer/History/HistoryInProgressCard.tsx';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {getUserHistoryRequest} from 'appRedux/thunks';
import {resetEditState} from 'appRedux/UserDataSlice.ts';
import {Text} from 'common/components';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import VisitCard from 'TabLayer/Main/VisitCard.tsx';

const History = () => {
  const dispatch = useAppDispatch();
  const list = useAppSelector(state => state.data.orderHistory ?? []);
  const {t} = useTranslation(['profile']);

  const visible = useMemo(() => {
    const filtered = list.filter(o => o.status !== 'no_show');
    return filtered;
  }, [list]);

  useFocusEffect(
    useCallback(() => {
      dispatch(resetEditState());
      dispatch(getUserHistoryRequest());
    }, [dispatch]),
  );

  const renderItem: ListRenderItem<HistoryOrder> = ({item}) => {
    switch (item.status) {
      case 'scheduled':
        return <VisitCard order={historyToCurrentOrder(item)} />;
      case 'completed':
        return <HistoryCompletedCard order={item} />;
      case 'cancelled':
      case 'canceled':
        return <HistoryCancelledCard order={item} />;
      case 'in_progress':
        return <HistoryInProgressCard order={item} />;
      default:
        return null;
    }
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text font={'I14'} color={'brownGrey'} style={styles.emptyText}>
        {t('profile:historyEmpty')}
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={visible}
        keyExtractor={item =>
          `${item.id}-${item.date}-${item.status}-${item.services.join('|')}`
        }
        renderItem={renderItem}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={[
          styles.listContent,
          visible.length === 0 && styles.emptyList,
        ]}
      />
    </View>
  );
};

export default History;

const styles = StyleSheet.create((theme, rt) => ({
  container: {
    flex: 1,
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
  },
}));
