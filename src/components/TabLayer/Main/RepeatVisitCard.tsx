import {View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {RepeatOrder, Service} from 'api/types';
import {useAppDispatch} from 'appRedux';

import {
  setSelectedSpecialist,
  setSelectedVisitSlots,
  setServices,
} from 'appRedux/UserDataSlice.ts';
import {Button, Text} from 'common/components';
import dayjs from 'dayjs';
import {allServicesClearEditFlowParams} from 'navigation/paramList';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import {buildVisitSlotsFromServicesAndSpecialists} from 'utils/bookingVisitSlots';

type Props = {
  order: RepeatOrder;
};

const RepeatVisitCard = ({order}: Props) => {
  const {t} = useTranslation(['main']);
  const dispatch = useAppDispatch();
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <Text font={'I14'}>{t('main:repeatHeader')}</Text>
      <Text font={'I14'} color={'brownGrey'} style={styles.caption}>
        {t('main:repeatCaption')}
      </Text>
      <View style={styles.divider} />
      <Text style={styles.procedureName} font={'I14Semibold'}>
        {order.services.map(it => it.name).join(', ')}
      </Text>
      <View style={styles.timeDurationRow}>
        <Text font={'I14'} style={styles.timeDurationText}>
          {order.services
            ? (() => {
                const totalMinutes = order.services
                  .map(it => it.duration)
                  .reduce((a, c) => a + c, 0);
                const d = dayjs.duration(totalMinutes, 'minutes');
                const hours = d.hours();
                const minutes = d.minutes();
                if (hours > 0 && minutes > 0)
                  return `${hours} ${t('main:hours')} ${minutes} ${t(
                    'main:minutes',
                  )}`;
                if (hours > 0) return `${hours} ${t('main:hours')}`;
                return `${minutes} ${t('main:minutes')}`;
              })()
            : ''}
        </Text>
        <View style={styles.dot} />
        <Text font={'I14'} style={styles.timeDurationText}>
          {t('main:sar') +
            ' ' +
            order.services
              .map(it => parseInt(it.price, 10))
              .reduce((accumulator, currentValue) => {
                return accumulator + currentValue;
              }, 0)}
        </Text>
        {/*<View style={styles.dot} />*/}
        {/*<Text font={'I14'} style={styles.timeDurationText}>*/}
        {/*  {dayjs(order.date).format('MMMM DD')}*/}
        {/*</Text>*/}
        {/*<View style={styles.dot} />*/}
        {/*<Text font={'I14'} style={styles.timeDurationText}>*/}
        {/*  {dayjs(order.date).format('HH:mm')}*/}
        {/*</Text>*/}
      </View>
      <Button
        onPress={() => {
          dispatch(setSelectedSpecialist(order.specialist));
          const services: Service[] = order.services.map(s => ({
            ...s,
            description: '',
            images: [],
            isGroup: false,
            rating: undefined,
          }));
          dispatch(setServices(services));
          dispatch(
            setSelectedVisitSlots(
              buildVisitSlotsFromServicesAndSpecialists({
                services,
                appointmentDate: '',
                fallbackSpecialist: order.specialist,
                specialists: order.specialists,
              }),
            ),
          );
          navigation.navigate('AllServices', {
            categoryId: undefined,
            ...allServicesClearEditFlowParams,
          });
        }}
        containerStyle={[styles.btnsRepeat, styles.btnsRepeatFirst]}
        text={t('main:repeatAppointment')}
      />
      <Button
        containerStyle={styles.btnsRepeat}
        variant={'outline'}
        onPress={() => navigation.navigate('LeaveFeedback', {order})}
        text={t('main:leaveAReview')}
      />
    </View>
  );
};

export default RepeatVisitCard;

const styles = StyleSheet.create((theme, rt) => ({
  btns: {
    width: '100%',
  },

  btnsRepeat: {
    height: 40,
  },
  btnsRepeatFirst: {
    marginBottom: 10,
    marginTop: 16,
  },
  btnsRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  btnsYesNo: {
    gap: 8,
    width: '48%',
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

  modalContainer: {
    alignItems: 'center',
    backgroundColor: theme.background.white,
    borderRadius: 20,
    gap: 16,
    padding: 16,
    width: rt.screen.width - 32,
  },
  procedureName: {
    marginBottom: 8,
  },
  schedule: {
    backgroundColor: theme.background.whiteOpacity,
    borderRadius: 10,
    color: theme.text.white,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  textAlign: {
    textAlign: 'center',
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
    color: theme.text.white,
    opacity: 0.42,
    width: '50%',
  },
}));
