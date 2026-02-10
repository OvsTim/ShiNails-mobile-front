import {TouchableOpacity, View} from 'react-native';
import {Button, Text} from 'common/components';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import Delete from '../../../assets/svg/Delete.tsx';

const VisitCard = () => {
  const {t} = useTranslation(['main']);

  return (
    <View style={styles.container}>
      <View style={styles.firstRow}>
        <Text style={styles.yourVisit} font={'I14'}>
          {t('main:yourVisitHeader')}
        </Text>
        <Text style={styles.schedule} font={'I12'}>
          {t('main:scheduled')}
        </Text>
      </View>
      <Text font={'I14'} style={styles.caption}>
        {t('main:scheduledCaption')}
      </Text>
      <View style={styles.divider} />
      <Text style={styles.procedureName} font={'I14Semibold'}>
        {'Full bode massage'}
      </Text>
      <View style={styles.timeDurationRow}>
        <Text font={'I14'} style={styles.timeDurationText}>
          {'60 min'}
        </Text>
        <View style={styles.dot} />
        <Text font={'I14'} style={styles.timeDurationText}>
          {'SAR'}
        </Text>
        <View style={styles.dot} />
        <Text font={'I14'} style={styles.timeDurationText}>
          {'today'}
        </Text>
      </View>
      <View style={styles.lastRow}>
        <Button
          containerStyle={styles.editBtn}
          text={t('main:editVisit')}
          variant={'white'}
        />
        <TouchableOpacity>
          <Delete />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default VisitCard;

const styles = StyleSheet.create((theme, rt) => ({
  caption: {
    color: theme.text.white,
    marginTop: 3,
    width: '100%',
  },
  container: {
    backgroundColor: theme.background.green,
    borderRadius: 20,
    margin: 16,
    padding: 16,
  },
  divider: {
    backgroundColor: theme.background.white,
    height: 1,
    marginVertical: 16,
    opacity: 0.16,
    width: '100%',
  },
  dot: {
    backgroundColor: theme.background.white,
    borderRadius: 2,
    height: 4,
    width: 4,
  },
  editBtn: {
    height: 40,
  },
  firstRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  lastRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  procedureName: {
    color: theme.text.white,
    marginBottom: 8,
  },
  schedule: {
    backgroundColor: theme.background.whiteOpacity,
    borderRadius: 10,
    color: theme.text.white,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  timeDurationRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  timeDurationText: {
    color: theme.text.white,
    opacity: 0.42,
  },
  yourVisit: {
    color: theme.text.white,
    opacity: 0.42,
    width: '50%',
  },
}));
