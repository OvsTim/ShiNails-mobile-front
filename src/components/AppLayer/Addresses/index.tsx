import {FC, useCallback, useState} from 'react';
import {I18nManager, FlatList, TouchableOpacity, View} from 'react-native';
import {StaticScreenProps} from '@react-navigation/core';
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import type {Address} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {
  deleteUserAddressesRequest,
  getUserAddressesRequest,
} from 'appRedux/thunks';
import {setLocation} from 'appRedux/UserDataSlice';
import {Button, DialogView, Text} from 'common/components';
import {RootStackParamList} from 'navigation/Navigator';
import {useTranslation} from 'react-i18next';
import {StyleSheet, UnistylesRuntime} from 'react-native-unistyles';
import Delete from '../../../assets/svg/Delete.tsx';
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
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [addressToDelete, setAddressToDelete] = useState<Address | null>(null);

  useFocusEffect(
    useCallback(() => {
      dispatch(getUserAddressesRequest());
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
      navigation.navigate('SelectLocation', {
        selectedAddress: {
          addressId: address.id,
          addressLine: address.addressLine,
          lat: address.coords.lat,
          lng: address.coords.lng,
          title: address.title,
        },
      });
    },
    [dispatch, navigation],
  );

  const onDeletePress = useCallback((item: Address) => {
    setAddressToDelete(item);
    setDeleteModalVisible(true);
  }, []);

  const onConfirmDelete = useCallback(() => {
    if (!addressToDelete) return;
    setDeleteModalVisible(false);
    setAddressToDelete(null);
    dispatch(deleteUserAddressesRequest(addressToDelete.id)).then(() => {
      dispatch(getUserAddressesRequest());
    });
  }, [dispatch, addressToDelete]);

  const onCancelDelete = useCallback(() => {
    setDeleteModalVisible(false);
    setAddressToDelete(null);
  }, []);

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
          <View style={styles.changeRow}>
            <TouchableOpacity
              style={styles.changeButton}
              onPress={() => onItemPress(item)}
              activeOpacity={0.7}>
              <Text font={'I14Semibold'} color={'green'}>
                {fromSelectLocation
                  ? t('addresses:selectAddress')
                  : t('addresses:changeAddress')}
              </Text>
              <PencilLine
                style={I18nManager.isRTL ? styles.editIconRtl : styles.editIcon}
              />
            </TouchableOpacity>
            <TouchableOpacity
              hitSlop={{bottom: 12, left: 12, right: 12, top: 12}}
              onPress={() => onDeletePress(item)}
              activeOpacity={0.7}>
              <Delete
                stroke={
                  UnistylesRuntime.getTheme()?.text.brownGrey ?? '#B1A079'
                }
                strokeOpacity={1}
                style={[
                  styles.deleteIcon,
                  I18nManager.isRTL && styles.deleteIconRtl,
                ]}
              />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    ),
    [fromSelectLocation, onDeletePress, onItemPress, t],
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
      <DialogView
        isVisible={deleteModalVisible}
        modalStyle={{}}
        onBackButtonPress={onCancelDelete}
        onBackdropPress={onCancelDelete}
        onSwipeComplete={onCancelDelete}
        onModalHide={onCancelDelete}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle} font={'I20'} color={'green'}>
            {t('addresses:deleteConfirmTitle')}
          </Text>
          <Text style={styles.modalSubtitle} font={'I14'} color={'brownGrey'}>
            {t('addresses:deleteConfirmSubtitle')}
          </Text>
          <View style={styles.modalButtons}>
            <Button
              onPress={onConfirmDelete}
              style={styles.modalButton}
              variant="outline"
              text={t('addresses:yes')}
            />
            <Button
              onPress={onCancelDelete}
              style={styles.modalButton}
              variant="outline"
              text={t('addresses:no')}
            />
          </View>
        </View>
      </DialogView>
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
  changeButton: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  changeRow: {
    alignItems: 'center',
    flexDirection: 'row',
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
  deleteIcon: {
    opacity: 0.8,
  },
  deleteIconRtl: {
    transform: [{scaleX: -1}],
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
  phoneInput: {},
  root: {
    backgroundColor: theme.background.bg,
    flex: 1,
  },
}));
