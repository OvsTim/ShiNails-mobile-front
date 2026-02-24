import React, {forwardRef, useMemo} from 'react';
import {
  GooglePlacesAutocomplete,
  type GooglePlacesAutocompleteRef,
} from 'react-native-google-places-autocomplete';
import type {LatLng} from 'react-native-maps';
import {UnistylesRuntime} from 'react-native-unistyles';
import i18n from 'utils/i18n';
import {screenLog} from 'utils/logging';

export type AddressAutocompleteRef =
  | GooglePlacesAutocompleteRef
  | {getAddressText: () => string};

export type AddressPlace = {
  address: string;
  point: LatLng;
};

type Props = {
  placeholder?: string;
  value?: string;
  onPlaceSelect: (place: AddressPlace) => void;
  onChangeText?: (text: string) => void;
};

const AddressAutocomplete = forwardRef<AddressAutocompleteRef | null, Props>(
  function AddressAutocomplete(
    {placeholder, value, onPlaceSelect, onChangeText},
    ref,
  ) {
    const theme = UnistylesRuntime.getTheme();

    const styles = useMemo(() => {
      if (!theme) return {};
      return {
        container: {
          flex: 0,
        },
        description: {
          color: theme.text.black,
          fontFamily: 'Involve-Medium',
          fontSize: 14,
        },
        listView: {
          backgroundColor: theme.background.white,
          borderColor: theme.stroke.primaryNotActive,
          borderRadius: 12,
          borderWidth: 1,
          marginTop: 8,
          overflow: 'hidden' as const,
        },
        poweredContainer: {
          display: 'none' as const,
        },
        row: {
          backgroundColor: theme.background.white,
          minHeight: 44,
          paddingHorizontal: 20,
          paddingVertical: 14,
        },
        separator: {
          backgroundColor: theme.stroke.primaryNotActive,
          height: 1,
        },
        textInput: {
          backgroundColor: 'transparent',
          color: theme.text.black,
          flex: 1,
          fontFamily: 'Involve-Medium',
          fontSize: 14,
          fontWeight: '500' as const,
          height: 24,
          lineHeight: 20,
          margin: 0,
          padding: 0,
          textAlign: 'left' as const,
          textAlignVertical: 'center' as const,
        },
        textInputContainer: {
          alignItems: 'center' as const,
          backgroundColor: theme.background.white,
          borderColor: theme.background.transparent,
          borderRadius: 26,
          borderWidth: 1,
          flexDirection: 'row' as const,
          height: 52,
          paddingHorizontal: 20,
          paddingVertical: 14,
        },
      };
    }, [theme]);

    const lang = i18n.language?.slice(0, 2) || 'en';

    return (
      <GooglePlacesAutocomplete
        ref={ref as React.Ref<GooglePlacesAutocompleteRef>}
        placeholder={placeholder ?? ''}
        minLength={2}
        fetchDetails
        enablePoweredByContainer={false}
        suppressDefaultStyles
        query={{
          key: 'AIzaSyDEIdg_t8MTo1Q0nUW4va1lUl7fkIsh4p4',
          language: lang,
          types: 'address',
        }}
        textInputProps={{
          placeholderTextColor:
            theme?.text.placeholderBrownGray ?? 'rgba(177, 160, 121,0.5)',
        }}
        styles={styles}
        onPress={(data, details = null) => {
          if (!details?.geometry?.location) return;
          const {lat, lng} = details.geometry.location;
          screenLog.info('detail', details, data);
          onPlaceSelect({
            address: data.description,
            point: {latitude: lat, longitude: lng},
          });
        }}
      />
    );
  },
);

export default AddressAutocomplete;
