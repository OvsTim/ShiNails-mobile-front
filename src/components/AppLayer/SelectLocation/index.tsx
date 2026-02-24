import {useCallback, useRef, useState} from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';
import {useFocusEffect, useNavigation} from '@react-navigation/native';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {setLocation} from 'appRedux/UserDataSlice.ts';
import {AddressAutocomplete, Button, Text} from 'common/components';
import {useIsAnonymous} from 'hooks';
import {useTranslation} from 'react-i18next';
import MapView, {Marker} from 'react-native-maps';
import {LatLng, Region} from 'react-native-maps';
import {StyleSheet} from 'react-native-unistyles';
import Location from '../../../assets/svg/Location.tsx';
import Minus from '../../../assets/svg/Minus.tsx';
import Plus from '../../../assets/svg/Plus.tsx';

const SelectLocation = () => {
  const {t} = useTranslation(['selectLocation']);
  const dispatch = useAppDispatch();
  const location = useAppSelector(state => state.data.point);
  const address = useAppSelector(state => state.data.textAddress);
  const mapRef = useRef<MapView>(null);
  const placesRef = useRef<{getAddressText: () => string} | null>(null);
  const [zoom, setZoom] = useState<number>(0);
  const navigation = useNavigation();
  const isAnonymous = useIsAnonymous();
  const [point, setPoint] = useState<LatLng | null>(location || null);
  const [textAddress, setTextAddress] = useState(address || '');
  const [scrollEnabled, setScrollEnabled] = useState(true);

  useFocusEffect(
    useCallback(() => {
      if (isAnonymous) {
        navigation.navigate('TabStack', {screen: 'Profile'});
      } else if (address) {
        setTimeout(
          () => (placesRef.current as {setAddressText?: (t: string) => void})?.setAddressText?.(address),
          0,
        );
      }
    }, [address, isAnonymous, navigation]),
  );

  if (isAnonymous) {
    return null;
  }

  const onContinue = () => {
    const addressText =
      placesRef.current?.getAddressText?.() ?? textAddress;
    if (!point || !addressText) {
      return;
    }

    dispatch(setLocation({point, address: addressText}));
    navigation.navigate('ConfirmOrder');
  };

  const handleRegionChange = (
    _region: Region,
    details: {isGesture?: boolean},
  ) => {
    if (details?.isGesture) {
      setScrollEnabled(false);
    }
  };

  const handleRegionChangeComplete = (
    _region: Region,
    details: {isGesture?: boolean},
  ) => {
    if (details?.isGesture) {
      setTimeout(() => setScrollEnabled(true), 100);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={styles.keyboardView}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        scrollEnabled={scrollEnabled}
        showsVerticalScrollIndicator={false}>
        <View style={styles.container}>
          <Text style={styles.title} font={'I14Semibold'}>
            {t('selectLocation:enterAddress')}
          </Text>
          <AddressAutocomplete
            ref={placesRef}
            placeholder={t('selectLocation:enterAddressPh')}
            value={textAddress}
            onChangeText={setTextAddress}
            onPlaceSelect={({address, point: coords}) => {
              setTextAddress(address);
              setPoint(coords);
            }}
          />
          <Text style={styles.text} font={'I14'}>
            {t('selectLocation:pleaseSelectAddress')}
          </Text>
          <View style={styles.mapView}>
            <MapView
              initialRegion={{
                latitude: 24.718219,
                latitudeDelta: 0.25,
                longitude: 46.671909,
                longitudeDelta: 0.25,
              }}
              ref={mapRef}
              userInterfaceStyle={'light'}
              onPress={e => setPoint(e.nativeEvent.coordinate)}
              onRegionChange={handleRegionChange}
              onRegionChangeComplete={handleRegionChangeComplete}
              onMapLoaded={() => {
                mapRef.current?.getCamera().then(camera => {
                  setZoom(camera.zoom || 0);
                });
              }}
              style={styles.map}>
              {point ? <Marker coordinate={point} /> : null}
            </MapView>
            <View style={styles.zoomContainer}>
              <TouchableOpacity
                onPress={() => {
                  if (zoom === 0) return;
                  const newZoom = zoom - 1;
                  mapRef.current?.animateCamera(
                    {zoom: newZoom},
                    {duration: 300},
                  );
                  setZoom(newZoom);
                }}
                style={styles.zoomTouchhable}>
                <Minus />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  const newZoom = zoom + 1;
                  mapRef.current?.animateCamera(
                    {zoom: newZoom},
                    {duration: 300},
                  );
                  setZoom(newZoom);
                }}
                style={styles.zoomTouchhable}>
                <Plus />
              </TouchableOpacity>
            </View>
          </View>
          <View style={styles.addressNameRow}>
            <Location />
            <Text font={'I14'} style={styles.addressName}>
              {point
                ? point.latitude + ', ' + point.longitude
                : t('selectLocation:addressName')}
            </Text>
          </View>
          {/*<TouchableOpacity style={styles.changeTouchable}>*/}
          {/*  <Text font={'I14Semibold'} style={styles.changeText}>*/}
          {/*    {t('selectLocation:changeAddress')}*/}
          {/*  </Text>*/}
          {/*  <PencilLine />*/}
          {/*</TouchableOpacity>*/}
          {point && textAddress ? (
            <Button text={t('selectLocation:continue')} onPress={onContinue} />
          ) : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default SelectLocation;

const styles = StyleSheet.create((theme, rt) => ({
  addressName: {color: theme.text.black},
  addressNameRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
    marginTop: 28,
  },
  changeText: {color: theme.text.green},
  changeTouchable: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 40,
  },
  container: {
    margin: 16,
  },
  keyboardView: {
    flex: 1,
  },
  map: {
    aspectRatio: 1,
    width: rt.screen.width - 32,
  },
  mapView: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  text: {
    marginBottom: 10,
    marginTop: 28,
  },
  title: {
    marginVertical: 12,
  },
  zoomContainer: {
    alignItems: 'center',
    bottom: 16,
    flexDirection: 'row',
    gap: 16,
    position: 'absolute',
    right: 16,
  },
  zoomTouchhable: {
    alignItems: 'center',
    backgroundColor: theme.background.white,
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
}));
