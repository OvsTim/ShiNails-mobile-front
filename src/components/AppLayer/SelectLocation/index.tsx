import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  InteractionManager,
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
  getBookingAreaRequest,
  getUserProfileRequest,
  postBookingValidateRequest,
  postUserAddressesRequest,
} from 'appRedux/thunks';
import {postBookingGroup} from 'appRedux/thunks/booking';
import {
  clearBookingPaymentSelection,
  setLocation,
} from 'appRedux/UserDataSlice.ts';
import {AddressAutocomplete, Button, Text} from 'common/components';
import {useToast} from 'context';
import {useIsAnonymous} from 'hooks';
import type {SelectLocationSelectedAddress} from 'navigation/paramList';
import {useTranslation} from 'react-i18next';
import MapView, {Marker, Polygon} from 'react-native-maps';
import {LatLng, Region} from 'react-native-maps';
import {StyleSheet} from 'react-native-unistyles';
import i18n from 'utils/i18n';
import {screenLog} from 'utils/logging';
import {errorToast, getThunkRejectionMessage} from 'utils/toasts';
import Location from '../../../assets/svg/Location.tsx';
import Minus from '../../../assets/svg/Minus.tsx';
import PencilLine from '../../../assets/svg/PencilLine.tsx';
import Plus from '../../../assets/svg/Plus.tsx';
import {getReverseGeocodeAddress} from '../../../config/places.ts';
import {buildBookingPayloadSelection} from '../../../utils/bookingVisitSlots.ts';
import {isPointInAnyPolygon} from '../../../utils/geo.ts';

const DEFAULT_REGION = {
  latitude: 24.718219,
  latitudeDelta: 0.25,
  longitude: 46.671909,
  longitudeDelta: 0.25,
};

const SelectLocation = () => {
  const {t} = useTranslation(['selectLocation', 'groupBooking']);
  const {showToast} = useToast();
  const dispatch = useAppDispatch();
  const navigation = useNavigation();
  const route = useRoute();
  const params = route.params as
    | {
        selectedAddress?: SelectLocationSelectedAddress;
        forGroupBooking?: boolean;
        groupBookingData?: {
          name: string;
          phoneNumber: string;
          numberOfPeople: number;
          comment: string;
        };
      }
    | undefined;
  const location = useAppSelector(state => state.data.point);
  const address = useAppSelector(state => state.data.textAddress);
  const isEdit = useAppSelector(state => state.data.isEdit === true);
  const addresses = useAppSelector(state => state.data.addresses);
  const selectedServices = useAppSelector(state =>
    state.data.isEdit ? state.data.editServices : state.data.selectedServices,
  );
  const selectedSpecialist = useAppSelector(state =>
    state.data.isEdit
      ? state.data.editSelectedSpecialist
      : state.data.selectedSpecialist,
  );
  const selectedVisitSlots = useAppSelector(
    state => state.data.selectedVisitSlots,
  );
  const appointmentDate = useAppSelector(state =>
    state.data.isEdit
      ? state.data.editAppointmentDate
      : state.data.appointmentDate,
  );
  const currentOrder = useAppSelector(state => state.data.currentOrder);
  const areas = useAppSelector(state => state.data.areas);
  const mapRef = useRef<MapView>(null);
  const placesRef = useRef<{
    getAddressText: () => string;
    setAddressText?: (t: string) => void;
  } | null>(null);
  const [zoom, setZoom] = useState<number>(0);
  const isAnonymous = useIsAnonymous();
  const selectedAddress = params?.selectedAddress;
  const forGroupBooking = params?.forGroupBooking;
  const groupBookingData = params?.groupBookingData;
  const [point, setPoint] = useState<LatLng | null>(() => {
    if (selectedAddress) {
      return {latitude: selectedAddress.lat, longitude: selectedAddress.lng};
    }

    return location || null;
  });
  const [textAddress, setTextAddress] = useState(() => {
    if (selectedAddress) return selectedAddress.addressLine;
    return address || '';
  });
  const [scrollEnabled, setScrollEnabled] = useState(true);
  const [loading, setLoading] = useState(false);
  const [isOutsideArea, setIsOutsideArea] = useState(false);
  const selectedAddressIdRef = useRef<number | null>(
    selectedAddress?.addressId ?? null,
  );
  const prefilledAddressIdRef = useRef<number | null>(null);
  const hasPrefilledFromDefaultRef = useRef(false);
  const animateToPointRef = useRef<LatLng | null>(null);
  const mountedRef = useRef(true);
  const regionChangeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
  const animateTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isFocused = useIsFocused();

  const clearSavedAddressRouteParam = useCallback(() => {
    selectedAddressIdRef.current = null;
    navigation.setParams({
      selectedAddress: undefined,
    } as never);
  }, [navigation]);

  const polygonCoordinates = useMemo(() => {
    if (!areas?.length) return [];
    return areas.map(area => ({
      coordinates: area.points.map(p => ({
        latitude: p.lat,
        longitude: p.lng,
      })),
      id: area.id,
    }));
  }, [areas]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (regionChangeTimeoutRef.current != null) {
        clearTimeout(regionChangeTimeoutRef.current);
        regionChangeTimeoutRef.current = null;
      }

      if (animateTimeoutRef.current != null) {
        clearTimeout(animateTimeoutRef.current);
        animateTimeoutRef.current = null;
      }
    };
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (isAnonymous && !forGroupBooking) {
        navigation.navigate('TabStack', {screen: 'Profile'});
        return;
      }

      if (!isAnonymous) {
        dispatch(getUserProfileRequest());
      }

      dispatch(getBookingAreaRequest());
      selectedAddressIdRef.current = selectedAddress?.addressId ?? null;
      if (selectedAddress) {
        const coords = {
          latitude: selectedAddress.lat,
          longitude: selectedAddress.lng,
        };
        setPoint(coords);
        setTextAddress(selectedAddress.addressLine);
        setTimeout(() => {
          if (!mountedRef.current) return;
          placesRef.current?.setAddressText?.(selectedAddress.addressLine);
          mapRef.current?.animateToRegion(
            {
              ...coords,
              latitudeDelta: 0.25,
              longitudeDelta: 0.25,
            },
            500,
          );
        }, 0);
      } else {
        if (location) {
          setPoint(location);
          animateToPointRef.current = location;
        }

        if (address) {
          setTextAddress(address);
          setTimeout(() => {
            if (!mountedRef.current) return;
            placesRef.current?.setAddressText?.(address);
          }, 0);
        }
      }
    }, [
      address,
      dispatch,
      forGroupBooking,
      isAnonymous,
      location,
      navigation,
      selectedAddress,
    ]),
  );

  useEffect(() => {
    if (selectedAddress && mountedRef.current) {
      setPoint({latitude: selectedAddress.lat, longitude: selectedAddress.lng});
      setTextAddress(selectedAddress.addressLine);
    }
  }, [selectedAddress]);

  useEffect(() => {
    const toAnimate = animateToPointRef.current;
    if (!point || !toAnimate) return;
    if (
      Math.abs(point.latitude - toAnimate.latitude) < 1e-9 &&
      Math.abs(point.longitude - toAnimate.longitude) < 1e-9
    ) {
      animateToPointRef.current = null;
      InteractionManager.runAfterInteractions(() => {
        if (animateTimeoutRef.current != null) {
          clearTimeout(animateTimeoutRef.current);
        }

        animateTimeoutRef.current = setTimeout(() => {
          animateTimeoutRef.current = null;
          if (!mountedRef.current) return;
          mapRef.current?.animateToRegion(
            {
              latitude: point.latitude,
              latitudeDelta: 0.25,
              longitude: point.longitude,
              longitudeDelta: 0.25,
            },
            500,
          );
        }, 100);
      });
    }

    return () => {
      if (animateTimeoutRef.current != null) {
        clearTimeout(animateTimeoutRef.current);
        animateTimeoutRef.current = null;
      }
    };
  }, [point]);

  useEffect(() => {
    if (isAnonymous || selectedAddress || !addresses?.length) return;
    const preferredAddress = addresses.find(a => a.isDefault) ?? addresses[0];
    if (!preferredAddress || hasPrefilledFromDefaultRef.current) return;
    hasPrefilledFromDefaultRef.current = true;
    prefilledAddressIdRef.current = preferredAddress.id;
    selectedAddressIdRef.current = preferredAddress.id;
    const coords = {
      latitude: preferredAddress.coords.lat,
      longitude: preferredAddress.coords.lng,
    };
    if (!mountedRef.current) return;
    setPoint(coords);
    setTextAddress(preferredAddress.addressLine);
    setTimeout(() => {
      if (!mountedRef.current) return;
      placesRef.current?.setAddressText?.(preferredAddress.addressLine);
    }, 0);
  }, [addresses, isAnonymous, selectedAddress]);

  const onContinue = useCallback(() => {
    const inputAddressText = placesRef.current?.getAddressText?.() ?? '';
    const addressText =
      inputAddressText.trim().length > 0
        ? inputAddressText.trim()
        : textAddress.trim();
    if (!point || loading) return;
    if (!addressText) {
      showToast(t('selectLocation:enterAddressPh'), 'warn');
      return;
    }

    if (forGroupBooking && groupBookingData) {
      setLoading(true);
      dispatch(
        postBookingGroup({
          ...groupBookingData,
          address: addressText,
          locationCoords: {lat: point.latitude, lng: point.longitude},
        }),
      )
        .then(unwrapResult)
        .then(() => {
          showToast(t('groupBooking:requestSentSuccess'), 'success');
          navigation.navigate('TabStack', {screen: 'Main'});
        })
        .catch(() => {})
        .finally(() => {
          if (mountedRef.current) setLoading(false);
        });
      return;
    }

    const setLocationAndNavigate = () => {
      dispatch(setLocation({point, address: addressText}));
      dispatch(clearBookingPaymentSelection());
      navigation.navigate('ConfirmOrder');
    };

    const runPreOrderThen = async (onSuccess: () => void): Promise<boolean> => {
      let payloadSelection = buildBookingPayloadSelection({
        appointmentDate,
        selectedSpecialist,
        services: selectedServices,
        slots: selectedVisitSlots,
      });
      if (!payloadSelection) {
        const serviceIds = (selectedServices ?? []).map(s => s.id);
        const slots = selectedVisitSlots ?? [];
        const slotSpecialistIds = slots
          .map(slot => Number(slot.specialistId))
          .filter(id => Number.isFinite(id));
        const effectiveDate =
          appointmentDate?.trim() ||
          slots.find(s => (s.appointmentDate ?? '').trim().length > 0)
            ?.appointmentDate?.trim() ||
          '';
        if (serviceIds.length > 0 && effectiveDate.length > 0) {
          if (slotSpecialistIds.length === 1) {
            const sid = slotSpecialistIds[0]!;
            payloadSelection = {
              appointmentDates: serviceIds.map(() => effectiveDate),
              serviceIds,
              specialistIds: serviceIds.map(() => sid),
            };
          } else if (slotSpecialistIds.length === serviceIds.length) {
            payloadSelection = {
              appointmentDates: serviceIds.map(() => effectiveDate),
              serviceIds,
              specialistIds: slotSpecialistIds,
            };
          } else if (selectedSpecialist?.id != null) {
            const sid = Number(selectedSpecialist.id);
            if (Number.isFinite(sid)) {
              payloadSelection = {
                appointmentDates: serviceIds.map(() => effectiveDate),
                serviceIds,
                specialistIds: serviceIds.map(() => sid),
              };
            }
          }
        }
      }
      if (!payloadSelection) {
        screenLog.warn('select-location pre-order skipped: payload unresolved', {
          appointmentDate,
          selectedServicesCount: selectedServices?.length ?? 0,
          slotsCount: selectedVisitSlots?.length ?? 0,
        });
        showToast('Unable to continue with current booking selection', 'warn');
        return false;
      }

      try {
        screenLog.info('select-location pre-order request', {
          appointmentDates: payloadSelection.appointmentDates,
          serviceIds: payloadSelection.serviceIds,
          specialistIds: payloadSelection.specialistIds,
        });
        await dispatch(
          postBookingValidateRequest({
            address: {
              lat: point.latitude,
              lng: point.longitude,
              name: addressText,
            },
            appointmentDates: payloadSelection.appointmentDates,
            serviceIds: payloadSelection.serviceIds,
            specialistIds: payloadSelection.specialistIds,
            ...(isEdit && currentOrder?.id != null
              ? {appointmentId: currentOrder.id}
              : {}),
          }),
        ).unwrap();
        onSuccess();
        return true;
      } catch (error) {
        screenLog.warn('select-location pre-order failed', {error});
        const msg =
          getThunkRejectionMessage(error) ??
          t('selectLocation:preOrderValidateFallback');
        errorToast(msg);
        return false;
      }
    };

    if (isEdit) {
      setLoading(true);
      runPreOrderThen(setLocationAndNavigate).finally(() => {
        if (mountedRef.current) setLoading(false);
      });
      return;
    }

    if (selectedAddressIdRef.current != null) {
      setLoading(true);
      runPreOrderThen(setLocationAndNavigate).finally(() => {
        if (mountedRef.current) setLoading(false);
      });
      return;
    }

    const matchedExistingAddress = addresses?.find(addr => {
      const sameCoords =
        Math.abs(point.latitude - addr.coords.lat) < 1e-6 &&
        Math.abs(point.longitude - addr.coords.lng) < 1e-6;
      if (!sameCoords) return false;
      const existingLine = (addr.addressLine ?? '').trim().toLowerCase();
      const currentLine = addressText.trim().toLowerCase();
      if (!existingLine || !currentLine) return true;
      return existingLine === currentLine;
    });
    if (matchedExistingAddress) {
      selectedAddressIdRef.current = matchedExistingAddress.id;
      setLoading(true);
      runPreOrderThen(setLocationAndNavigate).finally(() => {
        if (mountedRef.current) setLoading(false);
      });
      return;
    }

    const prefilledSavedAddress =
      prefilledAddressIdRef.current != null
        ? addresses?.find(a => a.id === prefilledAddressIdRef.current)
        : undefined;
    if (prefilledSavedAddress && selectedAddressIdRef.current === prefilledSavedAddress.id) {
      const sameCoords =
        Math.abs(point.latitude - prefilledSavedAddress.coords.lat) < 1e-6 &&
        Math.abs(point.longitude - prefilledSavedAddress.coords.lng) < 1e-6;
      if (sameCoords) {
        runPreOrderThen(setLocationAndNavigate);
        return;
      }
    }

    setLoading(true);
    dispatch(
      postUserAddressesRequest({
        addressLine: addressText,
        coords: {lat: point.latitude, lng: point.longitude},
        isDefault: true,
        title: addressText,
      }),
    )
      .then(unwrapResult)
      .then(created => {
        const maybeId =
          (created as {data?: {id?: number}} | undefined)?.data?.id ??
          (created as {id?: number} | undefined)?.id;
        if (typeof maybeId === 'number') {
          selectedAddressIdRef.current = maybeId;
        }
        return runPreOrderThen(setLocationAndNavigate);
      })
      .catch(() => {})
      .finally(() => {
        if (mountedRef.current) setLoading(false);
      });
  }, [
    addresses,
    dispatch,
    forGroupBooking,
    groupBookingData,
    isEdit,
    loading,
    navigation,
    point,
    selectedServices,
    selectedSpecialist,
    selectedVisitSlots,
    appointmentDate,
    currentOrder?.id,
    showToast,
    t,
    textAddress,
  ]);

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
      if (regionChangeTimeoutRef.current != null) {
        clearTimeout(regionChangeTimeoutRef.current);
      }

      regionChangeTimeoutRef.current = setTimeout(() => {
        regionChangeTimeoutRef.current = null;
        if (mountedRef.current) setScrollEnabled(true);
      }, 100);
    }
  };

  const onMapPress = useCallback(
    async (e: {nativeEvent: {coordinate: LatLng}}) => {
      clearSavedAddressRouteParam();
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
          placesRef.current?.setAddressText?.(address);
        }
      } catch (_) {
        // leave address empty or keep previous
      }
    },
    [areas, clearSavedAddressRouteParam],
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

  if (isAnonymous && !forGroupBooking) {
    return null;
  }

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
              clearSavedAddressRouteParam();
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
                toolbarEnabled={false}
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
          <TouchableOpacity
            style={styles.changeTouchable}
            onPress={() =>
              navigation.navigate('Addresses', {fromSelectLocation: true})
            }>
            <Text font={'I14Semibold'} style={styles.changeText}>
              {t('selectLocation:changeAddress')}
            </Text>
            <PencilLine />
          </TouchableOpacity>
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
