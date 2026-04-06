import {useRef, useState} from 'react';
import {TouchableOpacity, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {Service} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {addService, removeService} from 'appRedux/UserDataSlice.ts';
import {images} from 'assets';
import {BlurView, NetworkImage, Text} from 'common/components';
import {useToast} from 'context';
import {useIsAnonymous} from 'hooks';
import {useTranslation} from 'react-i18next';
import {ICarouselInstance} from 'react-native-reanimated-carousel';
import {StyleSheet} from 'react-native-unistyles';
import {getImagePath} from 'utils/images.ts';
import {displayServiceRating} from 'utils/serviceRating.ts';
import CheckWhiteOn from '../../../assets/svg/CheckWhiteOn.tsx';
import StarWhite from '../../../assets/svg/StawWhite.tsx';

type Props = {
  service: Service;
};
const EMPTY_STATE: Service[] = [];
const ServiceCard = ({service}: Props) => {
  const [imageData] = useState([images.service_2, images.service]);
  const dispatch = useAppDispatch();
  const selectedServices = useAppSelector(
    state => state.data.selectedServices || EMPTY_STATE,
  );
  const {t} = useTranslation(['main']);
  const {t: tCommon} = useTranslation(['common']);
  const {showToast} = useToast();
  const isAnonymous = useIsAnonymous();
  const ref = useRef<ICarouselInstance>(null);
  const navigation = useNavigation();

  const requireAuth = () => {
    showToast(tCommon('authorizationRequired'), 'warn');
    navigation.navigate('TabStack', {screen: 'Profile'});
  };

  return (
    <View style={styles.border}>
      <View style={styles.container}>
        <View>
          <TouchableOpacity
            onPress={() => {
              navigation.navigate('ServiceDetail', {
                fromMainRecommended: true,
                id: service.id,
              });
            }}>
            <NetworkImage
              style={{borderRadius: 20, height: 260, width: 232}}
              source={{uri: getImagePath(service.imageUrl)}}
            />
          </TouchableOpacity>
          {/*<Carousel*/}
          {/*  ref={ref}*/}
          {/*  onConfigurePanGesture={gestureChain =>*/}
          {/*    gestureChain.activeOffsetX([-10, 10])*/}
          {/*  }*/}
          {/*  height={260}*/}
          {/*  width={232}*/}
          {/*  style={{height: 260, width: 232}}*/}
          {/*  data={imageData}*/}
          {/*  // onProgressChange={progress}*/}
          {/*  renderItem={({index}) => (*/}
          {/*    <Image style={styles.image} source={imageData[index]} />*/}
          {/*  )}*/}
          {/*/>*/}
        </View>

        <BlurView
          blurType={'systemUltraThinMaterialDark'}
          blurAmount={10}
          style={styles.blurView}>
          <View>
            <TouchableOpacity
              onPress={() => {
                navigation.navigate('ServiceDetail', {
                  fromMainRecommended: true,
                  id: service.id,
                });
              }}>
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
                {service.price + ' ' + t('main:sar')}
              </Text>
              <View style={styles.dot} />
              <Text font={'I12'} style={styles.timeDurationText}>
                {displayServiceRating(service.rating)}
              </Text>
              <StarWhite />
            </View>
            <TouchableOpacity
              onPress={() => {
                if (isAnonymous) return requireAuth();
                if (
                  selectedServices &&
                  selectedServices.filter(it => it.id === service.id).length > 0
                ) {
                  dispatch(removeService(service.id));
                } else {
                  dispatch(addService(service));
                }
              }}
              style={styles.selectBtn}>
              <Text font={'I14Semibold'} style={styles.selectTxt}>
                {t('main:select')}
              </Text>
            </TouchableOpacity>
          </View>
        </BlurView>
        {selectedServices &&
        selectedServices.filter(it => it.id === service.id).length > 0 ? (
          <CheckWhiteOn style={styles.check} />
        ) : null}
      </View>
    </View>
  );
};

export default ServiceCard;

const styles = StyleSheet.create((theme, rt) => ({
  blurView: {
    borderRadius: 20,
    bottom: 0,
    padding: 16,
    position: 'absolute',
    width: 232,
  },
  border: {
    borderRadius: 20,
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
    // height: (rt.screen.height / 640) * 260,
    // width: (rt.screen.width / 360) * 232,
    height: 260,
    width: 232,
  },
  pagerView: {
    flex: 1,
  },
  selectBtn: {
    alignSelf: 'flex-start',
    backgroundColor: theme.background.white,
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 3,
  },
  selectTxt: {color: theme.text.green},

  timeDurationRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    marginVertical: 8.5,
  },
  timeDurationText: {
    color: theme.text.white,
    opacity: 0.6,
  },
  title: {
    color: theme.text.white,
  },
}));
