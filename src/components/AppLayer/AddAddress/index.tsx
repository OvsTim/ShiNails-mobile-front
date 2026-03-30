import {useCallback, useMemo, useRef, useState} from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  useFocusEffect,
  useIsFocused,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {
  deleteUserAddressesRequest,
  getBookingAreaRequest,
  postUserAddressesRequest,
} from 'appRedux/thunks';
import {AddressAutocomplete, Button, Text} from 'common/components';
import {useIsAnonymous} from 'hooks';
import type {AddAddressParams} from 'navigation/paramList';
import {useTranslation} from 'react-i18next';
import MapView, {Marker, Polygon} from 'react-native-maps';
import {LatLng, Region} from 'react-native-maps';
import {StyleSheet} from 'react-native-unistyles';
import i18n from 'utils/i18n';
import Location from '../../../assets/svg/Location.tsx';
import Minus from '../../../assets/svg/Minus.tsx';
import Plus from '../../../assets/svg/Plus.tsx';
import {getReverseGeocodeAddress} from '../../../config/places.ts';
import {isPointInAnyPolygon} from '../../../utils/geo.ts';

const DEFAULT_REGION = {
  latitude: 24.718219,
  latitudeDelta: 0.25,
  longitude: 46.671909,
  longitudeDelta: 0.25,
};

const AddAddress = () => {
  const {t} = useTranslation(['selectLocation']);
  const dispatch = useAppDispatch();
  const route = useRoute();
  const params = route.params as AddAddressParams | undefined;
  const location = useAppSelector(state => state.data.point);
  const address = useAppSelector(state => state.data.textAddress);
  const areas = useAppSelector(state => state.data.areas);
  const mapRef = useRef<MapView>(null);
  const placesRef = useRef<{getAddressText: () => string} | null>(null);
  const [zoom, setZoom] = useState<number>(0);
  const navigation = useNavigation();
  const isAnonymous = useIsAnonymous();
  const [point, setPoint] = useState<LatLng | null>(() =>
    params
      ? {latitude: params.lat, longitude: params.lng}
      : location
      ? location
      : null,
  );
  const [textAddress, setTextAddress] = useState(() =>
    params ? params.addressLine : address || '',
  );
  const [scrollEnabled, setScrollEnabled] = useState(true);
  const [loading, setLoading] = useState(false);
  const [isOutsideArea, setIsOutsideArea] = useState(false);
  const isFocused = useIsFocused();

  const polygonCoordinates = useMemo(() => {
    if (!areas?.length) return [];
    return areas.map(area => ({
      id: area.id,
      coordinates: area.points.map(p => ({
        latitude: parseFloat(p.lat),
        longitude: parseFloat(p.lng),
      })),
    }));
  }, [areas]);

  useFocusEffect(
    useCallback(() => {
      if (isAnonymous) {
        navigation.navigate('TabStack', {screen: 'Profile'});
        return;
      }

      dispatch(getBookingAreaRequest());
      const prefill = params?.addressLine ?? address;
      if (prefill) {
        setTimeout(
          () =>
            (
              placesRef.current as {setAddressText?: (t: string) => void}
            )?.setAddressText?.(prefill),
          0,
        );
      }
    }, [address, dispatch, isAnonymous, navigation, params?.addressLine]),
  );

  if (isAnonymous) {
    return null;
  }

  const onContinue = useCallback(() => {
    const addressText = placesRef.current?.getAddressText?.() ?? textAddress;
    if (!point || !addressText || loading) return;

    setLoading(true);
    const addPayload = {
      addressLine: addressText,
      coords: {lat: point.latitude, lng: point.longitude},
      isDefault: true,
      title: addressText,
    };

    if (params?.addressId) {
      dispatch(deleteUserAddressesRequest(params.addressId))
        .then(unwrapResult)
        .then(() => dispatch(postUserAddressesRequest(addPayload)))
        .then(unwrapResult)
        .then(() => navigation.goBack())
        .catch(() => {})
        .finally(() => setLoading(false));
    } else {
      dispatch(postUserAddressesRequest(addPayload))
        .then(unwrapResult)
        .then(() => navigation.goBack())
        .catch(() => {})
        .finally(() => setLoading(false));
    }
  }, [dispatch, navigation, params?.addressId, point, textAddress, loading]);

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

  const onMapPress = useCallback(
    async (e: {nativeEvent: {coordinate: LatLng}}) => {
      const coord = e.nativeEvent.coordinate;
      setPoint(coord);
      setIsOutsideArea(!isPointInAnyPolygon(coord, areas));
      const lang = i18n.language?.slice(0, 2) || 'en';
      try {
        const address = await getReverseGeocodeAddress(
          coord.latitude,
          coord.longitude,
          lang,
        );
        if (address) {
          setTextAddress(address);
          (
            placesRef.current as {setAddressText?: (t: string) => void}
          )?.setAddressText?.(address);
        }
      } catch (_) {
        // leave address empty or keep previous
      }
    },
    [areas],
  );

  const handleZoom = async (delta: number) => {
    if (!mapRef.current) return;

    try {
      const camera = await mapRef.current.getCamera();

      if (Platform.OS === 'ios') {
        // Apple Maps (iOS) uses camera.altitude for zoom, not camera.zoom.
        const currentAltitude =
          typeof camera.altitude === 'number' && camera.altitude > 0
            ? camera.altitude
            : 1000;

        // zoom-in => smaller altitude, zoom-out => larger altitude
        const factor = 0.7;
        const newAltitude =
          delta > 0 ? currentAltitude * factor : currentAltitude / factor;

        // Keep altitude in a safe range.
        const clampedAltitude = Math.max(1, Math.min(newAltitude, 100000000));

        mapRef.current.animateCamera(
          {altitude: clampedAltitude},
          {duration: 300},
        );
        return;
      }

      // Google Maps (Android) uses camera.zoom.
      const currentZoom = typeof camera.zoom === 'number' ? camera.zoom : zoom;
      const newZoom = Math.max(0, Math.min(currentZoom + delta, 20));
      mapRef.current.animateCamera({zoom: newZoom}, {duration: 300});
      setZoom(newZoom);
    } catch (_) {
      // no-op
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
              setIsOutsideArea(!isPointInAnyPolygon(coords, areas));
              mapRef.current?.animateToRegion(
                {
                  latitude: coords.latitude,
                  latitudeDelta: 0.25,
                  longitude: coords.longitude,
                  longitudeDelta: 0.25,
                },
                500,
              );
            }}
          />
          <Text style={styles.text} font={'I14'}>
            {t('selectLocation:pleaseSelectAddress')}
          </Text>
          <View style={styles.mapView}>
            {isFocused ? (
              <MapView
                initialRegion={
                  point
                    ? {
                        latitude: point.latitude,
                        latitudeDelta: 0.25,
                        longitude: point.longitude,
                        longitudeDelta: 0.25,
                      }
                    : params
                      ? {
                          latitude: params.lat,
                          latitudeDelta: 0.25,
                          longitude: params.lng,
                          longitudeDelta: 0.25,
                        }
                      : DEFAULT_REGION
                }
                ref={mapRef}
                userInterfaceStyle={'light'}
                onPress={onMapPress}
                onRegionChange={handleRegionChange}
                onRegionChangeComplete={handleRegionChangeComplete}
                onMapLoaded={() => {
                  mapRef.current?.getCamera().then(camera => {
                    setZoom(camera.zoom || 0);
                  });
                }}
                style={styles.map}>
                {polygonCoordinates.map(({id, coordinates}) => (
                  <Polygon
                    key={id}
                    coordinates={coordinates}
                    fillColor="rgba(0,180,0,0.15)"
                    strokeColor="rgba(0,180,0,0.7)"
                    strokeWidth={2}
                  />
                ))}
                {point ? <Marker coordinate={point} /> : null}
              </MapView>
            ) : (
              <View style={[styles.map, styles.mapPlaceholder]} />
            )}
            <View style={styles.zoomContainer}>
              <TouchableOpacity
                onPress={() => handleZoom(-1)}
                style={styles.zoomTouchhable}>
                <Minus />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleZoom(1)}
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
          {isOutsideArea && !!areas?.length ? (
            <Text style={styles.outsideError} font={'I14'}>
              {t('selectLocation:outsideServiceArea')}
            </Text>
          ) : null}
          {point && textAddress && !isOutsideArea ? (
            <Button
              loading={loading}
              text={t('selectLocation:continue')}
              onPress={onContinue}
            />
          ) : null}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default AddAddress;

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
  mapPlaceholder: {
    backgroundColor: theme.background.card,
  },
  mapView: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  outsideError: {
    color: theme.text.red,
    marginBottom: 16,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40 + rt.insets.bottom,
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
