import {useRef} from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  useWindowDimensions,
  View,
} from 'react-native';
import {StaticScreenProps} from '@react-navigation/core';
import useServiceDetailController from 'AppLayer/ServiceDetail/controller.tsx';
import {
  BackButton,
  Button,
  NetworkImage,
  ReviewCard,
  Text,
} from 'common/components';
import {ProgressDark} from 'common/components/Progress.tsx';
import {RootStackParamList} from 'navigation/paramList.ts';
import {useTranslation} from 'react-i18next';
import {useSharedValue} from 'react-native-reanimated';
import Carousel, {ICarouselInstance} from 'react-native-reanimated-carousel';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {StyleSheet} from 'react-native-unistyles';
import {getImagePath} from 'utils/images.ts';
import {displayServiceRating} from 'utils/serviceRating.ts';
import Star from '../../../assets/svg/Star.tsx';

const SCROLL_RANGE = 300;

type Props = StaticScreenProps<RootStackParamList['ServiceDetail']>;

const AnimatedScrollView = Animated.createAnimatedComponent(ScrollView);

const ServiceDetail = ({route}: Props) => {
  const {width} = useWindowDimensions();
  const {t} = useTranslation(['serviceDetail', 'masterDetail']);
  const progress = useSharedValue<number>(0);
  const controller = useServiceDetailController(route.params);
  const ref = useRef<ICarouselInstance>(null);
  const scrollY = useRef(new Animated.Value(0)).current;
  const insets = useSafeAreaInsets();

  const imageOpacity = scrollY.interpolate({
    extrapolate: 'clamp',
    inputRange: [0, SCROLL_RANGE],
    outputRange: [1, 0],
  });

  const headerOpacity = scrollY.interpolate({
    extrapolate: 'clamp',
    inputRange: [0, SCROLL_RANGE],
    outputRange: [0, 1],
  });

  if (!controller.service) {
    return (
      <View style={styles.loaderView}>
        <ProgressDark />
      </View>
    );
  }

  const images = controller.service.images ?? [];
  const heroImage =
    images[0] != null && images[0] !== ''
      ? images[0]
      : controller.service.photoUrl ?? '';
  const serviceReviews = controller.service.reviews
    .map(review => {
      if (
        review == null ||
        typeof review !== 'object' ||
        !('comment' in review) ||
        !('rating' in review) ||
        !('userName' in review)
      ) {
        return null;
      }

      const comment = review.comment;
      const rating = review.rating;
      const userName = review.userName;
      if (
        typeof comment !== 'string' ||
        typeof rating !== 'number' ||
        typeof userName !== 'string'
      ) {
        return null;
      }

      return {comment, rating, userName};
    })
    .filter(
      (it): it is {comment: string; rating: number; userName: string} =>
        it != null,
    );

  return (
    <View style={styles.container}>
      <View style={[styles.stickyHeader, {paddingTop: insets.top}]}>
        <Animated.View
          style={[styles.stickyHeaderBg, {opacity: headerOpacity}]}
        />
        <BackButton />
        <Animated.View
          style={[styles.stickyHeaderName, {opacity: headerOpacity}]}>
          <Text font="I20" color="green">
            {controller.service.name}
          </Text>
        </Animated.View>
      </View>

      <AnimatedScrollView
        onScroll={Animated.event(
          [{nativeEvent: {contentOffset: {y: scrollY}}}],
          {useNativeDriver: false},
        )}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scrollContent}>
        <Animated.View style={{opacity: imageOpacity}}>
          {images.length >= 2 ? (
            <Carousel
              ref={ref}
              onConfigurePanGesture={gestureChain =>
                gestureChain.activeOffsetX([-10, 10])
              }
              height={width}
              width={width}
              style={{height: width, width: width}}
              data={images}
              onProgressChange={(offsetProgress, absoluteProgress) => {
                progress.value = absoluteProgress;
              }}
              enabled={images.length > 1}
              renderItem={({index}) => {
                return (
                  <NetworkImage
                    style={styles.image}
                    source={{uri: getImagePath(images[index])}}
                  />
                );
              }}
            />
          ) : (
            <NetworkImage
              style={styles.image}
              source={{uri: getImagePath(heroImage)}}
            />
          )}
          {/*<Image*/}
          {/*  style={styles.image}*/}
          {/*  source={{uri: getImagePath(controller.service.photoUrl||'')}}*/}
          {/*/>*/}
        </Animated.View>
        <View style={styles.content}>
          <Animated.View style={{opacity: imageOpacity}}>
            <Text font="I20" color="green">
              {controller.service.name}
            </Text>
          </Animated.View>
          <Text font={'I14'}>{controller.service.description}</Text>
          <View style={styles.tagsRow}>
            {controller.service.tags.map(tag => (
              <View key={tag} style={styles.tagBackground}>
                <Text font={'I14'} color={'brownGrey'}>
                  {tag}
                </Text>
              </View>
            ))}
          </View>
          {!controller.isAlreadyAdded ? (
            <Button
              text={t('serviceDetail:bookAVisit')}
              onPress={controller.onBookPressed}
            />
          ) : null}
          <View style={styles.reviewsRow}>
            <Text font={'I20'} color={'green'}>
              {t('serviceDetail:reviews')}
            </Text>
            <View style={styles.ageSpecRow}>
              <Star />
              <Text font={'I14'}>
                {displayServiceRating(controller.service.rating)}
              </Text>
            </View>
          </View>
          <Pressable
            style={styles.leaveFeedbackCard}
            onPress={controller.onLeaveFeedbackPress}>
            <Text
              font={'I14Semibold'}
              color={'green'}
              style={styles.leaveFeedbackTitle}>
              {t('masterDetail:shareExperienceTitle')}
            </Text>
            <Text
              font={'I12'}
              color={'brownGrey'}
              style={styles.leaveFeedbackSubtitle}>
              {t('masterDetail:shareExperienceSubtitle')}
            </Text>
            <View style={styles.leaveFeedbackStarsRow}>
              {[1, 2, 3, 4, 5].map(i => (
                <Star key={i} width={28} height={28} />
              ))}
            </View>
          </Pressable>
          {serviceReviews.map((review, index) => (
            <ReviewCard
              key={`${review.userName}-${review.comment}-${index}`}
              userName={review.userName}
              rating={review.rating}
              comment={review.comment}
            />
          ))}
        </View>
      </AnimatedScrollView>
    </View>
  );
};

export default ServiceDetail;
const styles = StyleSheet.create((theme, rt) => ({
  ageSpecRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  container: {
    flex: 1,
  },
  content: {
    gap: 8,
    padding: 16,
  },
  dot: {
    backgroundColor: theme.text.brownGrey,
    borderRadius: 8,
    height: 4,
    width: 4,
  },
  image: {
    borderRadius: 20,
    height: rt.screen.width,
    width: rt.screen.width,
  },
  leaveFeedbackCard: {
    alignItems: 'center',
    backgroundColor: theme.background.white,
    borderRadius: 20,
    gap: 8,
    justifyContent: 'center',
    paddingHorizontal: 8,
    paddingVertical: 12,
  },
  leaveFeedbackStarsRow: {
    flexDirection: 'row',
    gap: 4,
  },
  leaveFeedbackSubtitle: {
    textAlign: 'center',
  },
  leaveFeedbackTitle: {
    textAlign: 'center',
  },
  loaderView: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  reviewsRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  scrollContent: {
    paddingBottom: rt.insets.bottom + 16,
  },
  stickyHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    left: 0,
    paddingBottom: 12,
    paddingHorizontal: 4,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 10,
  },
  stickyHeaderBg: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: theme.background.bg,
  },
  stickyHeaderName: {
    flex: 1,
    justifyContent: 'center',
    marginLeft: 8,
  },
  tagBackground: {
    backgroundColor: theme.background.white,
    paddingHorizontal: 8,
    paddingVertical: 4.5,
  },
  tagsRow: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
}));
