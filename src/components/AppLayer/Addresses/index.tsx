import {FC, useCallback} from 'react';
import {I18nManager, FlatList, TouchableOpacity, View} from 'react-native';
import {StaticScreenProps} from '@react-navigation/core';
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import type {Address} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {getUserProfileRequest} from 'appRedux/thunks';
import {setLocation} from 'appRedux/UserDataSlice';
import {Button, Text} from 'common/components';
import {RootStackParamList} from 'navigation/Navigator';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import Location from '../../../assets/svg/Location.tsx';
import PencilLine from '../../../assets/svg/PencilLine.tsx';

type Props = StaticScreenProps<RootStackParamList['Addresses']>;

const Addresses: FC<Props> = () => {
  const {t} = useTranslation(['addresses']);
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const route = useRoute();
  const params = route.params as {fromSelectLocation?: boolean} | undefined;
  const fromSelectLocation = params?.fromSelectLocation === true;
  const addresses = useAppSelector(state => state.data.addresses);
  const data = addresses ?? [];

  useFocusEffect(
    useCallback(() => {
      dispatch(getUserProfileRequest());
    }, [dispatch]),
  );

  const onAddAddress = useCallback(() => {
    navigation.navigate('AddAddress');
  }, [navigation]);

  const onChangeAddress = useCallback(
    (address: Address) => {
      navigation.navigate('AddAddress', {
        addressId: address.id,
        addressLine: address.addressLine,
        lat: address.coords.lat,
        lng: address.coords.lng,
        title: address.title,
      });
    },
    [navigation],
  );

  const onSelectAddressForBooking = useCallback(
    (address: Address) => {
      dispatch(
        setLocation({
          address: address.addressLine,
          point: {
            latitude: address.coords.lat,
            longitude: address.coords.lng,
          },
        }),
      );
      navigation.goBack();
    },
    [dispatch, navigation],
  );

  const onItemPress = useCallback(
    (item: Address) => {
      if (fromSelectLocation) {
        onSelectAddressForBooking(item);
      } else {
        onChangeAddress(item);
      }
    },
    [fromSelectLocation, onChangeAddress, onSelectAddressForBooking],
  );

  const renderItem = useCallback(
    ({item}: {item: Address}) => (
      <View style={styles.card}>
        <View style={styles.cardTop}>
          <View style={styles.addressRow}>
            <Location />
            <Text font={'I14'} style={styles.addressName} numberOfLines={1}>
              {item.title || item.addressLine}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.changeRow}
            onPress={() => onItemPress(item)}
            activeOpacity={0.7}>
            <Text font={'I14Semibold'} color={'green'}>
              {t('addresses:changeAddress')}
            </Text>
            <PencilLine
              style={I18nManager.isRTL ? styles.editIconRtl : styles.editIcon}
            />
          </TouchableOpacity>
        </View>
      </View>
    ),
    [onItemPress, t],
  );

  const listEmptyComponent = useCallback(
    () => (
      <View style={styles.emptyState}>
        <Text font={'I20'} style={styles.emptyTitle}>
          {t('addresses:noAddressesYet')}
        </Text>
        <Button
          text={t('addresses:addAddress')}
          onPress={onAddAddress}
          style={styles.emptyButton}
        />
      </View>
    ),
    [onAddAddress, t],
  );

  const listFooterComponent = useCallback(() => {
    if (data.length === 0) return null;
    return (
      <>
        <Button
          variant="outline"
          text={t('addresses:addAddress')}
          onPress={onAddAddress}
          style={styles.addButton}
        />
        {/*<View style={styles.groupSection}>*/}
        {/*  <Text font={'I14Semibold'} style={styles.groupTitle}>*/}
        {/*    {t('addresses:groupServices')}*/}
        {/*  </Text>*/}
        {/*  <Text font={'I14'} style={styles.groupCaption}>*/}
        {/*    {t('addresses:groupVisitsSubmitRequest')}*/}
        {/*  </Text>*/}
        {/*  <TextInput*/}
        {/*    type="textBrown"*/}
        {/*    placeholder={t('addresses:enterPhoneNumber')}*/}
        {/*    containerStyle={styles.phoneInput}*/}
        {/*  />*/}
        {/*</View>*/}
      </>
    );
  }, [data.length, onAddAddress, t]);

  const keyExtractor = useCallback((item: Address) => String(item.id), []);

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
    </View>
  );
};

export default Addresses;

const styles = StyleSheet.create((theme, rt) => ({
  addButton: {
    alignSelf: 'stretch',
    marginBottom: 24,
  },
  addressName: {
    color: theme.text.black,
    flex: 1,
  },
  addressRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  card: {
    backgroundColor: theme.background.white,
    borderRadius: 20,
    gap: 12,
    marginBottom: 12,
    padding: 16,
  },
  cardTop: {
    gap: 12,
  },
  changeRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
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
  editIcon: {
    marginLeft: 0,
  },
  editIconRtl: {
    marginRight: 0,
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
  groupCaption: {
    color: theme.text.brownGrey,
    marginBottom: 16,
  },
  groupSection: {
    marginTop: 24,
  },
  groupTitle: {
    color: theme.text.black,
    marginBottom: 8,
  },
  phoneInput: {},
  root: {
    backgroundColor: theme.background.bg,
    flex: 1,
  },
}));
