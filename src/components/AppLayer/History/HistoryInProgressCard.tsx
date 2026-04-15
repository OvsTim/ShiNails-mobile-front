import {View} from 'react-native';
import type {HistoryOrder} from 'api/types';
import {Text} from 'common/components';
import dayjs from 'dayjs';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import {formatDurationMinutes} from 'utils/formatDurationMinutes';

type Props = {
  order: HistoryOrder;
};

const HistoryInProgressCard = ({order}: Props) => {
  const {t} = useTranslation(['main']);
  const visitDate = dayjs(order.date);
  const minutesUntil = visitDate.diff(dayjs(), 'minute');
  const showMinutesBefore = minutesUntil > 0 && minutesUntil <= 120;

  return (
    <View style={styles.container}>
      <View style={styles.firstRow}>
        <Text style={styles.yourVisit} font={'I14'}>
          {t('main:yourVisitHeader')}
        </Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText} font={'I12'}>
            {t('main:onTheWay')}
          </Text>
        </View>
      </View>
      <Text font={'I14'} style={styles.caption} color={'brownGrey'}>
        {t('main:onTheWayCaption')}
      </Text>
      {showMinutesBefore && (
        <Text font={'I14'} style={styles.beforeVisit} color={'brownGrey'}>
          {minutesUntil} {t('main:minutes')} {t('main:beforeVisit')}
        </Text>
      )}
      <View style={styles.divider} />
      <Text style={styles.procedureName} font={'I14Semibold'}>
        {order.services.length ? order.services.join(', ') : '—'}
      </Text>
      <View style={styles.timeDurationRow}>
        <Text font={'I14'} style={styles.timeDurationText}>
          {formatDurationMinutes(order.duration, t)}
        </Text>
        <View style={styles.dot} />
        <Text font={'I14'} style={styles.timeDurationText}>
          {t('main:sar') + ' ' + order.price}
        </Text>
        <View style={styles.dot} />
        <Text font={'I14'} style={styles.timeDurationText}>
          {visitDate.format('MMMM DD')}
        </Text>
        <View style={styles.dot} />
        <Text font={'I14'} style={styles.timeDurationText}>
          {visitDate.format('HH:mm')}
        </Text>
      </View>
    </View>
  );
};

export default HistoryInProgressCard;

const styles = StyleSheet.create((theme, _rt) => ({
  badge: {
    backgroundColor: theme.background.green,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeText: {
    color: theme.text.white,
  },
  beforeVisit: {
    marginTop: 4,
  },
  caption: {
    marginTop: 3,
    width: '100%',
  },
  container: {
    backgroundColor: theme.background.white,
    borderRadius: 20,
    margin: 16,
    padding: 16,
  },
  divider: {
    backgroundColor: theme.background.dividerLight,
    height: 1,
    marginVertical: 16,
    width: '100%',
  },
  dot: {
    backgroundColor: theme.text.brownGrey,
    borderRadius: 2,
    height: 4,
    width: 4,
  },
  firstRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  procedureName: {
    marginBottom: 8,
  },
  timeDurationRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  timeDurationText: {
    color: theme.text.brownGrey,
  },
  yourVisit: {
    color: theme.text.brownGrey,
    width: '50%',
  },
}));
