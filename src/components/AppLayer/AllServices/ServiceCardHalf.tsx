import {useRef, useState} from 'react';
import {TouchableOpacity, useWindowDimensions, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {Service} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {
  addEditService,
  addService,
  removeEditService,
  removeService,
} from 'appRedux/UserDataSlice.ts';
import {images} from 'assets';
import {BlurView, NetworkImage, Text} from 'common/components';
import {useToast} from 'context';
import {useIsAnonymous} from 'hooks';
import {useTranslation} from 'react-i18next';
import {ICarouselInstance} from 'react-native-reanimated-carousel';
import Carousel from 'react-native-reanimated-carousel/src/components/Carousel.tsx';
import {StyleSheet} from 'react-native-unistyles';
import {getImagePath} from 'utils/images.ts';
import {displayServiceRating} from 'utils/serviceRating.ts';
import CheckWhiteOn from '../../../assets/svg/CheckWhiteOn.tsx';
import StarWhite from '../../../assets/svg/StawWhite.tsx';

const HORIZONTAL_PADDING = 16;
const GAP = 10;
const CARD_WIDTH = (screenWidth: number) =>
  (screenWidth - 2 * HORIZONTAL_PADDING - GAP) / 2;

type Props = {
  service: Service;
  /** When set, pressing the card calls this instead of navigating to ServiceDetail / toggling selection. Used for gift card service picker. */
  onSelectService?: (service: Service) => void;
  /** When true, use group booking state and navigate to ServiceDetail with forGroupBooking. Used in group booking flow. */
  forGroupBooking?: boolean;
};
const EMPTY_STATE: Service[] = [];

const ServiceCardHalf = ({
  service,
  onSelectService,
  forGroupBooking = false,
}: Props) => {
  const [imageData] = useState([images.service_2, images.service]);
  const dispatch = useAppDispatch();
  const isEdit = useAppSelector(state => state.data.isEdit);
  const selectedServices = useAppSelector(state =>
    forGroupBooking
      ? state.data.selectedServices || EMPTY_STATE
      : isEdit
      ? state.data.editServices
      : state.data.selectedServices || EMPTY_STATE,
  );
  const {t} = useTranslation(['main']);
  const {t: tCommon} = useTranslation(['common']);
  const {showToast} = useToast();
  const isAnonymous = useIsAnonymous();
  const ref = useRef<ICarouselInstance>(null);
  const {width} = useWindowDimensions();
  const navigation = useNavigation();

  const cardWidth = CARD_WIDTH(width);

  const handlePress = () => {
    if (onSelectService) {
      if (isAnonymous && !forGroupBooking) {
        showToast(tCommon('authorizationRequired'), 'warn');
        navigation.navigate('TabStack', {screen: 'Profile'});
        return;
      }

      onSelectService(service);
      return;
    }

    if (forGroupBooking) {
      navigation.navigate('ServiceDetail', {
        forGroupBooking: true,
        id: service.id,
      });
      return;
    }

    navigation.navigate('ServiceDetail', {id: service.id});
  };

  const handleBlurPress = () => {
    if (onSelectService) {
      if (isAnonymous && !forGroupBooking) {
        showToast(tCommon('authorizationRequired'), 'warn');
        navigation.navigate('TabStack', {screen: 'Profile'});
        return;
      }

      onSelectService(service);
      return;
    }

    if (forGroupBooking) {
      const isAdded =
        selectedServices?.some(it => it.id === service.id) ?? false;
      if (isAdded) {
        dispatch(removeService(service.id));
      } else {
        dispatch(addService(service));
      }

      return;
    }

    if (isAnonymous) {
      showToast(tCommon('authorizationRequired'), 'warn');
      navigation.navigate('TabStack', {screen: 'Profile'});
      return;
    }

    if (isEdit) {
      if (
        selectedServices &&
        selectedServices.filter(it => it.id === service.id).length > 0
      ) {
        dispatch(removeEditService(service.id));
      } else {
        dispatch(addEditService(service));
      }
    } else if (
      selectedServices &&
      selectedServices.filter(it => it.id === service.id).length > 0
    ) {
      dispatch(removeService(service.id));
    } else {
      dispatch(addService(service));
    }
  };

  return (
    <View style={styles.border}>
      <View style={[styles.container, {width: cardWidth}]}>
        <TouchableOpacity onPress={handlePress}>
          {/*<Image*/}
          {/*  style={{borderRadius: 20, height: 260, width: cardWidth}}*/}
          {/*  source={{uri: getImagePath(service.images[0])}}*/}
          {/*/>*/}
          <Carousel
            ref={ref}
            onConfigurePanGesture={gestureChain =>
              gestureChain.activeOffsetX([-10, 10])
            }
            height={260}
            width={cardWidth}
            style={{height: 260, width: cardWidth}}
            data={service.images}
            enabled={service.images.length > 1}
            // onProgressChange={progress}
            renderItem={({index}) => (
              <NetworkImage
                style={styles.image}
                source={{uri: getImagePath(service.images[index])}}
              />
            )}
          />
        </TouchableOpacity>

        <BlurView
          blurType={'systemUltraThinMaterialDark'}
          blurAmount={10}
          style={styles.blurView}>
          <View>
            <TouchableOpacity onPress={handleBlurPress}>
              <Text style={styles.title} font={'I14'}>
                {service.name}
              </Text>
            </TouchableOpacity>
            <View style={styles.timeDurationRow}>
              <Text font={'I12'} style={styles.timeDurationText}>
                {service.duration + ' ' + t('main:min')}
              </Text>
              <View style={styles.dot} />
              <Text font={'I12'} style={styles.timeDurationText}>
                {service.price + ' ' + t('sar')}
              </Text>
              <View style={styles.dot} />
            </View>
            <View style={styles.timeDurationRow}>
              <Text font={'I12'} style={styles.timeDurationText}>
                {displayServiceRating(service.rating)}
              </Text>
              <StarWhite />
            </View>
            <TouchableOpacity
              onPress={handleBlurPress}
              style={styles.selectBtn}>
              <Text font={'I14Semibold'} style={styles.selectTxt}>
                {t('main:select')}
              </Text>
            </TouchableOpacity>
          </View>
        </BlurView>
        {(!onSelectService || forGroupBooking) &&
        selectedServices &&
        selectedServices.filter(it => it.id === service.id).length > 0 ? (
          <CheckWhiteOn style={styles.check} />
        ) : null}
      </View>
    </View>
  );
};

export default ServiceCardHalf;

const styles = StyleSheet.create((theme, rt) => ({
  blurView: {
    borderRadius: 20,
    bottom: 0,
    padding: 16,
    position: 'absolute',
    width: (rt.screen.width - 2 * 16 - 10) / 2,
  },
  border: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  check: {
    left: 19,
    position: 'absolute',
    top: 19,
  },
  container: {},
  dot: {
    backgroundColor: theme.background.white,
    borderRadius: 2,
    height: 4,
    width: 4,
  },
  image: {
    height: 260,
    width: (rt.screen.width - 2 * 16 - 10) / 2,
  },
  pagerView: {
    flex: 1,
  },
  selectBtn: {
    alignSelf: 'flex-start',
    backgroundColor: theme.background.white,
    borderRadius: 4,
    marginTop: 8,
    paddingHorizontal: 5,
    paddingVertical: 3,
  },
  selectTxt: {color: theme.text.green},

  timeDurationRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    marginVertical: 4,
  },
  timeDurationText: {
    color: theme.text.white,
    opacity: 0.6,
  },
  title: {
    color: theme.text.white,
  },
}));
