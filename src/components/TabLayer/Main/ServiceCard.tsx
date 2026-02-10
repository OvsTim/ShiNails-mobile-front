import {useRef, useState} from 'react';
import {Dimensions, Image, TouchableOpacity, View} from 'react-native';
import {BlurView} from '@sbaiahmed1/react-native-blur';
import {images} from 'assets';
import {Text} from 'common/components';
import {useTranslation} from 'react-i18next';
import {ICarouselInstance} from 'react-native-reanimated-carousel';
import Carousel from 'react-native-reanimated-carousel/src/components/Carousel.tsx';
import {StyleSheet} from 'react-native-unistyles';
import StarWhite from '../../../assets/svg/StawWhite.tsx';

const ServiceCard = () => {
  const [imageData] = useState([images.service_2, images.service]);
  const {t} = useTranslation(['main']);
  const {width, height} = Dimensions.get('window');
  const CARD_WIDTH = (width / 360) * 232;
  const CARD_ASPECT = 260 * 232;
  const ref = useRef<ICarouselInstance>(null);
  return (
    <View style={styles.border}>
      <View style={styles.container}>
        <Carousel
          ref={ref}
          onConfigurePanGesture={gestureChain =>
            gestureChain.activeOffsetX([-10, 10])
          }
          // width={CARD_WIDTH}
          // style={{height: (height / 640) * 260, width: CARD_WIDTH}}
          height={260}
          width={232}
          style={{height: 260, width: 232}}
          data={imageData}
          // onProgressChange={progress}
          renderItem={({index}) => (
            <Image style={styles.image} source={imageData[index]} />
          )}
        />

        <BlurView
          blurType={'systemUltraThinMaterialDark'}
          blurAmount={10}
          style={styles.blurView}>
          <TouchableOpacity>
            <Text style={styles.title} font={'I14'}>
              {'SHI Dry Manicure'}
            </Text>
            <View style={styles.timeDurationRow}>
              <Text font={'I12'} style={styles.timeDurationText}>
                {'60 min'}
              </Text>
              <View style={styles.dot} />
              <Text font={'I12'} style={styles.timeDurationText}>
                {'SAR'}
              </Text>
              <View style={styles.dot} />
              <Text font={'I12'} style={styles.timeDurationText}>
                {'5'}
              </Text>
              <StarWhite />
            </View>
            <View style={styles.selectBtn}>
              <Text font={'I14Semibold'} style={styles.selectTxt}>
                {t('main:select')}
              </Text>
            </View>
          </TouchableOpacity>
        </BlurView>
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
