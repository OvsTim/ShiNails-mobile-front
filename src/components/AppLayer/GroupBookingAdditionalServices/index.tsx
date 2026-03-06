import {FC} from 'react';
import {FlatList, TouchableOpacity, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {Service} from 'api/types';
import useGroupBookingAdditionalServicesController from 'AppLayer/GroupBookingAdditionalServices/controller.tsx';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {addService, removeService} from 'appRedux/UserDataSlice.ts';
import {Button, Text} from 'common/components';
import {ProgressDark} from 'common/components/Progress.tsx';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import CheckOn from '../../../assets/svg/CheckOn.tsx';
import Info from '../../../assets/svg/Info.tsx';

const EMPTY_STATE: Service[] = [];
const INFO_CHECK_GAP = 25;
const CHECK_SIZE = 24;

const ServiceRow: FC<{
  service: Service;
}> = ({service}) => {
  const {t} = useTranslation(['groupBooking', 'main']);
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const selectedServices = useAppSelector(
    state => state.data.selectedServices || EMPTY_STATE,
  );
  const isSelected = selectedServices.some(it => it.id === service.id);

  const onInfoPress = () => {
    navigation.navigate('ServiceDetail', {
      forGroupBooking: true,
      id: service.id,
    });
  };

  const onSelectPress = () => {
    if (isSelected) {
      dispatch(removeService(service.id));
    } else {
      dispatch(addService(service));
    }
  };

  return (
    <View style={styles.row}>
      <View style={styles.rowContent}>
        <View style={styles.titleRow}>
          <Text
            style={styles.serviceName}
            font={'I14Semibold'}
            numberOfLines={1}>
            {service.name}
          </Text>
          <View style={styles.topRightRow}>
            <TouchableOpacity
              onPress={onInfoPress}
              hitSlop={{bottom: 12, left: 12, right: 12, top: 12}}
              style={styles.infoBtn}>
              <Info />
            </TouchableOpacity>
            {isSelected ? (
              <View style={styles.checkWrap}>
                <CheckOn />
              </View>
            ) : null}
          </View>
        </View>
        <View style={styles.metaRow}>
          <Text font={'I14'} style={styles.metaText}>
            {service.duration + ' ' + t('main:min')}
          </Text>
          <View style={styles.dot} />
          <Text font={'I14'} style={styles.metaText}>
            {service.price + ' ' + t('main:sar')}
          </Text>
        </View>
        <TouchableOpacity
          onPress={onSelectPress}
          style={isSelected ? styles.selectBtnSelected : styles.selectBtn}
          activeOpacity={0.8}>
          <Text
            font={'I14'}
            style={
              isSelected ? styles.selectBtnTextSelected : styles.selectBtnText
            }>
            {t('groupBooking:selectService')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const GroupBookingAdditionalServices: FC = () => {
  const controller = useGroupBookingAdditionalServicesController();
  const {t} = useTranslation(['groupBooking']);

  const renderEmpty = () => (
    <View style={styles.loader}>
      <ProgressDark />
    </View>
  );

  return (
    <View style={styles.topContainer}>
      <FlatList
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.container}
        data={controller.services}
        keyExtractor={item => String(item.id)}
        renderItem={({item}) => <ServiceRow service={item} />}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
      />
      {controller.isContinueVisible ? (
        <Button
          onPress={controller.onContinuePressed}
          text={t('groupBooking:continue')}
          style={styles.continueBtn}
        />
      ) : null}
    </View>
  );
};

export default GroupBookingAdditionalServices;

const HORIZONTAL_PADDING = 16;

const styles = StyleSheet.create((theme, rt) => ({
  checkWrap: {
    marginLeft: INFO_CHECK_GAP,
  },
  container: {
    paddingBottom: rt.insets.bottom + 100,
    paddingHorizontal: HORIZONTAL_PADDING,
    width: rt.screen.width,
  },
  continueBtn: {
    bottom: rt.insets.bottom + 16,
    position: 'absolute',
    width: rt.screen.width - 2 * HORIZONTAL_PADDING,
  },
  dot: {
    backgroundColor: theme.text.brownGrey,
    borderRadius: 2,
    height: 4,
    width: 4,
  },
  infoBtn: {},
  loader: {
    alignItems: 'center',
    height: 200,
    justifyContent: 'center',
    width: '100%',
  },
  metaRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  metaText: {
    color: theme.text.brownGrey,
  },
  row: {
    borderBottomWidth: 1,
    borderColor: theme.stroke.primaryActive,
    paddingVertical: 16,
    width: '100%',
  },
  rowContent: {
    flex: 1,
  },
  selectBtn: {
    alignSelf: 'flex-start',
    backgroundColor: theme.background.white,
    borderColor: theme.background.green,
    borderRadius: 500,
    borderWidth: 1,
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  selectBtnSelected: {
    alignSelf: 'flex-start',
    backgroundColor: theme.background.green,
    borderRadius: 500,
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  selectBtnText: {
    color: theme.text.green,
  },
  selectBtnTextSelected: {
    color: theme.text.white,
  },
  separator: {
    height: 0,
  },
  serviceName: {
    color: theme.text.green,
    flex: 1,
    marginRight: 8,
  },
  titleRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: CHECK_SIZE,
  },
  topContainer: {
    alignItems: 'center',
    backgroundColor: theme.background.bg,
    flex: 1,
  },
  topRightRow: {
    alignItems: 'center',
    flexDirection: 'row',
    minHeight: CHECK_SIZE,
  },
}));
