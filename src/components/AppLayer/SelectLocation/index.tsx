import {useRef, useState} from 'react';
import {TouchableOpacity, View} from 'react-native';
import {Button, Text, TextInput} from 'common/components';
import {useTranslation} from 'react-i18next';
import MapView from 'react-native-maps';
import {StyleSheet} from 'react-native-unistyles';
import Location from '../../../assets/svg/Location.tsx';
import Minus from '../../../assets/svg/Minus.tsx';
import PencilLine from '../../../assets/svg/PencilLine.tsx';
import Plus from '../../../assets/svg/Plus.tsx';

const SelectLocation = () => {
  const {t} = useTranslation(['selectLocation']);
  const mapRef = useRef<MapView>(null);
  const [zoom, setZoom] = useState<number>(0);

  return (
    <View style={styles.container}>
      <Text style={styles.title} font={'I14Semibold'}>
        {t('selectLocation:enterAddress')}
      </Text>
      <TextInput
        style={styles.input}
        type={'textBrown'}
        placeholder={t('selectLocation:enterAddressPh')}
      />
      <Text style={styles.text} font={'I14'}>
        {t('selectLocation:pleaseSelectAddress')}
      </Text>
      <View style={styles.mapView}>
        <MapView
          ref={mapRef}
          onMapLoaded={() => {
            mapRef.current?.getCamera().then(camera => {
              setZoom(camera.zoom || 0);
            });
          }}
          style={styles.map}
        />
        <View style={styles.zoomContainer}>
          <TouchableOpacity
            onPress={() => {
              if (zoom === 0) return;
              const newZoom = zoom - 1;
              mapRef.current?.animateCamera({zoom: newZoom}, {duration: 300});
              setZoom(newZoom);
            }}
            style={styles.zoomTouchhable}>
            <Minus />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              const newZoom = zoom + 1;
              mapRef.current?.animateCamera({zoom: newZoom}, {duration: 300});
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
          {t('selectLocation:addressName')}
        </Text>
      </View>
      <TouchableOpacity style={styles.changeTouchable}>
        <Text font={'I14Semibold'} style={styles.changeText}>
          {t('selectLocation:changeAddress')}
        </Text>
        <PencilLine />
      </TouchableOpacity>
      <Button text={t('selectLocation:continue')} />
    </View>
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
  input: {},
  map: {
    aspectRatio: 1,
    width: rt.screen.width - 32,
  },
  mapView: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  text: {
    marginBottom: 10,
    marginTop: 28,
  },
  title: {
    marginVertical: 12,
  },
  zoomContainer: {
    bottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    position: 'absolute',
    gap: 16,
    right: 16,
  },
  zoomTouchhable: {
    backgroundColor: theme.background.white,
    alignItems: 'center',
    height: 40,
    borderRadius: 20,
    width:40,
    justifyContent: 'center',
  },
}));
