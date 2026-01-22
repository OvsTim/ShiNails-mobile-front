import {FC, useMemo, useRef, useState} from 'react';
import {
  Animated,
  Image,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from 'react-native';
import {StaticScreenProps} from '@react-navigation/core';
import {useNavigation} from '@react-navigation/native';
import {useAppDispatch} from 'appRedux';
import {setPassedOnboarding} from 'appRedux/UserDataSlice.ts';
import {Text} from 'common/components';
import {useTranslation} from 'react-i18next';
import PagerView from 'react-native-pager-view';
import {StyleSheet} from 'react-native-unistyles';
import images from '../../../assets/images';
import ChewroneLeftWhite from '../../../assets/svg/ChewroneLeftWhite.tsx';
import ExpandingDot from 'common/components/ExpandingDot.tsx';
const AnimatedPagerView = Animated.createAnimatedComponent(PagerView);
type Props = StaticScreenProps<undefined>;

class PagerViewOnPageScrollEventData {}

const ARRAY_LENGTH = 7;
const ARRAY = Array.from(Array(ARRAY_LENGTH).keys())

const Onboarding: FC<Props> = () => {
  const {t} = useTranslation(['onboarding']);
  const [page, setPage] = useState(0);
  const {width} = useWindowDimensions();
  const dispatch = useAppDispatch();
  const pagerRef = useRef<PagerView>(null);
  const navigation = useNavigation();
  const scrollOffsetAnimatedValue = useRef(new Animated.Value(0)).current;
  const positionAnimatedValue = useRef(new Animated.Value(0)).current;
  const inputRange = [0, ARRAY.length];
  const scrollX = Animated.add(
    scrollOffsetAnimatedValue,
    positionAnimatedValue,
  ).interpolate({
    inputRange,
    outputRange: [0, ARRAY.length * width],
  });

  const onPageScroll = useMemo(
    () =>
      Animated.event<PagerViewOnPageScrollEventData>(
        [
          {
            nativeEvent: {
              offset: scrollOffsetAnimatedValue,
              position: positionAnimatedValue,
            },
          },
        ],
        {
          useNativeDriver: false,
        },
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  return (
    <View style={styles.container}>
      <AnimatedPagerView
        ref={pagerRef}
        onPageSelected={event => {
          setPage(event.nativeEvent.position);
        }}
        style={styles.pagerView}
        onPageScroll={onPageScroll}
        initialPage={0}>
        <View style={styles.page} key="1">
          <Image source={images.logo} style={styles.logo} />
          <Image
            resizeMode={'contain'}
            style={styles.onboardingCard}
            source={images.onboarding1}
          />
          <Text font={'I20'} style={styles.title}>
            {t('onboarding:slide1Title')}
          </Text>
          <Text font={'I12'} style={styles.extra}>
            {t('onboarding:slide1Extra')}
          </Text>
          <Text font={'I12'} style={styles.subtitle}>
            {t('onboarding:slide1Subtitle')}
          </Text>
        </View>
        <View style={styles.page} key="2">
          <Image source={images.logo} style={styles.logo} />
          <Image
            resizeMode={'contain'}
            style={styles.onboardingCard}
            source={images.onboarding2}
          />
          <Text font={'I20'} style={styles.title}>
            {t('onboarding:slide2Title')}
          </Text>
          <Text font={'I12'} style={styles.subtitle}>
            {t('onboarding:slide2Subtitle')}
          </Text>
        </View>
        <View style={styles.page} key="3">
          <Image source={images.logo} style={styles.logo} />
          <Image
            resizeMode={'contain'}
            style={styles.onboardingSlide}
            source={images.onboarding3}
          />
          <Text font={'I20'} style={styles.title}>
            {t('onboarding:slide3Title')}
          </Text>
          <Text font={'I12'} style={styles.subtitle}>
            {t('onboarding:slide3Subtitle')}
          </Text>
        </View>
        <View style={styles.page} key="4">
          <Image source={images.logo} style={styles.logo} />
          <Image
            resizeMode={'contain'}
            style={styles.onboardingCard}
            source={images.onboarding4}
          />
          <Text font={'I20'} style={styles.title}>
            {t('onboarding:slide4Title')}
          </Text>
          <Text font={'I12'} style={styles.subtitle}>
            {t('onboarding:slide4Subtitle')}
          </Text>
        </View>
        <View style={styles.page} key="5">
          <Image source={images.logo} style={styles.logo} />
          <Image
            resizeMode={'contain'}
            style={styles.onboardingCard}
            source={images.onboarding5}
          />
          <Text font={'I20'} style={styles.title}>
            {t('onboarding:slide5Title')}
          </Text>
          <Text font={'I12'} style={styles.subtitle}>
            {t('onboarding:slide5Subtitle')}
          </Text>
        </View>
        <View style={styles.page} key="6">
          <Image source={images.logo} style={styles.logo} />
          <Image
            resizeMode={'contain'}
            style={styles.onboardingCard}
            source={images.onboarding6}
          />
          <Text font={'I20'} style={styles.title}>
            {t('onboarding:slide6Title')}
          </Text>
          <Text font={'I12'} style={styles.subtitle}>
            {t('onboarding:slide6Subtitle')}
          </Text>
        </View>
        <View style={styles.page} key="7">
          <Image source={images.logo} style={styles.logo} />
          <Image
            resizeMode={'contain'}
            style={styles.onboardingCard}
            source={images.onboarding7}
          />
          <Text font={'I20'} style={styles.title}>
            {t('onboarding:slide6Title')}
          </Text>
          <Text font={'I12'} style={styles.subtitle}>
            {t('onboarding:slide6Subtitle')}
          </Text>
        </View>
      </AnimatedPagerView>
      <TouchableOpacity
        style={styles.skip}
        onPress={() => dispatch(setPassedOnboarding(true))}>
        <Text style={styles.skipText} font={'I12'}>
          {t('onboarding:skip')}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.continue}
        onPress={() => {
          if (page !== 6) {
            pagerRef.current?.setPage(page + 1);
            setPage(prevState => prevState + 1);
          } else {
            navigation.navigate('Book');
          }
        }}>
        <ChewroneLeftWhite />
      </TouchableOpacity>
      <View
        style={styles.indicator}>
        <ExpandingDot
          data={ARRAY}
          expandingDotWidth={16}
          //@ts-ignore
          scrollX={scrollX}
          inActiveDotOpacity={0.4}
          dotStyle={styles.dotStyle}
        />
      </View>
    </View>
  );
};

export default Onboarding;
const styles = StyleSheet.create((theme, rt) => ({
  container: {
    flex: 1,
  },
  indicator:{
    position: 'absolute',
    bottom: rt.insets.bottom+16,
    right: 0,
    left: 0,
    alignItems: 'center',
  },
  dotStyle: {
    width: 8,
    height: 8,
    backgroundColor: theme.text.green,
    borderRadius: 4,
    marginHorizontal: 4,
  },
  continue: {
    alignItems: 'center',
    backgroundColor: theme.text.green,
    borderRadius: 26,
    bottom: rt.insets.bottom + 16,
    height: 52,
    justifyContent: 'center',
    position: 'absolute',
    right: 16,
    transform: [{rotateY: '180deg'}],
    width: 52,
  },
  extra: {
    color: theme.text.brownGrey,
    marginHorizontal: 16,
    marginTop: 12,
    textAlign: 'center',
  },
  logo: {
    height: 54,
    width: 54,
  },
  onboardingCard: {
    height: ((rt.screen.width - 32) / 328) * 236,
    marginTop: 32,
    width: rt.screen.width - 32,
  },
  onboardingSlide: {
    height: ((rt.screen.width - 32) / 328) * 236,
    marginTop: 32,
    width: rt.screen.width,
  },
  page: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  pagerView: {
    flex: 1,
  },
  skip: {
    backgroundColor: theme.background.white,
    borderRadius: 10,
    paddingHorizontal: 10.5,
    paddingVertical: 4.5,
    position: 'absolute',
    right: 16,
    top: rt.insets.top + 32,
  },
  skipText: {
    color: theme.text.green,
  },
  subtitle: {
    color: theme.text.black,
    marginHorizontal: 16,
    marginTop: 12,
    textAlign: 'center',
  },
  title: {
    color: theme.text.green,
    marginHorizontal: 16,
    marginTop: 32,
    textAlign: 'center',
  },
}));
