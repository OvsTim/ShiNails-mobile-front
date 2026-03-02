import {useCallback, useMemo} from 'react';
import {FlatList, ListRenderItem, View} from 'react-native';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {useFocusEffect} from '@react-navigation/native';
import {resetEditState} from 'appRedux/UserDataSlice.ts';
import {getUserHistoryRequest} from 'appRedux/thunks';
import type {HistoryOrder} from 'api/types';
import {Text} from 'common/components';
import VisitCard from 'TabLayer/Main/VisitCard.tsx';
import {historyToCurrentOrder} from 'AppLayer/History/adapters';
import HistoryCancelledCard from 'AppLayer/History/HistoryCancelledCard.tsx';
import HistoryCompletedCard from 'AppLayer/History/HistoryCompletedCard.tsx';
import HistoryInProgressCard from 'AppLayer/History/HistoryInProgressCard.tsx';

const History = () => {
  const dispatch = useAppDispatch();
  const list = useAppSelector(state => state.data.orderHistory ?? []);
  const {t} = useTranslation(['profile']);

  const visible = useMemo(() => {
    const filtered = list.filter(o => o.status !== 'no_show');
    return [...filtered].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );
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
        keyExtractor={item => String(item.id)}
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
  listContent: {
    paddingBottom: rt.insets.bottom + 24,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  emptyList: {
    flexGrow: 1,
  },
  emptyText: {
    textAlign: 'center',
  },
}));
