import {useRef, useState} from 'react';
import {
  Animated,
  Pressable,
  ScrollView,
  useWindowDimensions,
  View,
} from 'react-native';
import {StaticScreenProps} from '@react-navigation/core';
import useMasterDetailController from 'AppLayer/MasterDetail/controller.tsx';
import {images} from 'assets';
import {BackButton, Button, NetworkImage, ReviewCard, Text} from 'common/components';
import {ProgressDark} from 'common/components/Progress.tsx';
import {RootStackParamList} from 'navigation/paramList.ts';
import {useTranslation} from 'react-i18next';
import {useSharedValue} from 'react-native-reanimated';
import {ICarouselInstance} from 'react-native-reanimated-carousel';
import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {StyleSheet} from 'react-native-unistyles';
import {getImagePath} from 'utils/images.ts';
import Star from '../../../assets/svg/Star.tsx';

const SCROLL_RANGE = 300;

type Props = StaticScreenProps<RootStackParamList['MasterDetail']>;
const HORIZONTAL_PADDING = 16;
const CARD_WIDTH = (screenWidth: number) =>
  screenWidth - 2 * HORIZONTAL_PADDING;

const AnimatedScrollView = Animated.createAnimatedComponent(ScrollView);
const AnimatedNetworkImage =
  Animated.createAnimatedComponent(NetworkImage);

const MasterDetail = ({route}: Props) => {
  const controller = useMasterDetailController(route.params);
  const {t} = useTranslation(['masterDetail']);
  const insets = useSafeAreaInsets();
  const scrollY = useRef(new Animated.Value(0)).current;
  const [imageData] = useState([images.service_2, images.service]);
  const {width} = useWindowDimensions();
  const progress = useSharedValue<number>(0);

  const ref = useRef<ICarouselInstance>(null);
  const cardWidth = CARD_WIDTH(width);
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

  if (!controller.specialist) {
    return (
      <View style={styles.loaderView}>
        <ProgressDark />
      </View>
    );
  }

  const onPressPagination = (index: number) => {
    ref.current?.scrollTo({
      animated: true,
      count: index - progress.value,
    });
  };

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
            {controller.specialist.name}
          </Text>
        </Animated.View>
      </View>

      <AnimatedScrollView
        onScroll={Animated.event(
          [{nativeEvent: {contentOffset: {y: scrollY}}}],
          {useNativeDriver: false},
        )}
        contentContainerStyle={{paddingBottom: insets.bottom + 16}}
        scrollEventThrottle={16}>
        <AnimatedNetworkImage
          resizeMode="cover"
          style={[styles.avatar, {opacity: imageOpacity}]}
          source={{uri: getImagePath(controller.specialist.photoUrl)}}
        />
        <View style={styles.content}>
          <Animated.View style={{opacity: imageOpacity}}>
            <Text font="I20" color="green">
              {controller.specialist.name}
            </Text>
          </Animated.View>

          <View style={styles.ageSpecRow}>
            <Text font={'I12'} color={'brownGrey'}>
              {'Age:46'}
            </Text>
            <View style={styles.dot} />
            <Text font={'I12'} color={'brownGrey'}>
              {controller.specialist.title}
            </Text>
          </View>
          <Text font={'I14'}>{controller.specialist.description}</Text>
          <View style={styles.tagsRow}>
            {controller.specialist.tags.map(tag => (
              <View key={tag} style={styles.tagBackground}>
                <Text font={'I14'} color={'brownGrey'}>
                  {tag}
                </Text>
              </View>
            ))}
          </View>
          {/*<Text font={'I20'} color={'green'}>*/}
          {/*  {t('masterDetail:galleryOfWorks')}*/}
          {/*</Text>*/}
          {/*<View>*/}
          {/*  <Carousel*/}
          {/*    ref={ref}*/}
          {/*    onConfigurePanGesture={gestureChain =>*/}
          {/*      gestureChain.activeOffsetX([-10, 10])*/}
          {/*    }*/}
          {/*    height={cardWidth}*/}
          {/*    width={cardWidth}*/}
          {/*    style={{height: cardWidth, width: cardWidth}}*/}
          {/*    data={imageData}*/}
          {/*    onProgressChange={(offsetProgress, absoluteProgress) => {*/}
          {/*      progress.value = absoluteProgress;*/}
          {/*    }}*/}
          {/*    // onProgressChange={progress}*/}
          {/*    renderItem={({index}) => (*/}
          {/*      <Image style={styles.image} source={imageData[index]} />*/}
          {/*    )}*/}
          {/*  />*/}
          {/*  <Pagination.Basic<{color: string}>*/}
          {/*    progress={progress}*/}
          {/*    data={imageData}*/}
          {/*    size={20}*/}
          {/*    dotStyle={{*/}
          {/*      backgroundColor: '#FFFFFF',*/}
          {/*      borderRadius: 8,*/}
          {/*      height: 8,*/}
          {/*      opacity: 0.4,*/}
          {/*      width: 8,*/}
          {/*    }}*/}
          {/*    activeDotStyle={{*/}
          {/*      backgroundColor: '#FFFFFF',*/}
          {/*      borderRadius: 8,*/}
          {/*      opacity: 1,*/}
          {/*    }}*/}
          {/*    containerStyle={[*/}
          {/*      {*/}
          {/*        bottom: 16,*/}
          {/*        gap: 4,*/}
          {/*        position: 'absolute',*/}
          {/*      },*/}
          {/*    ]}*/}
          {/*    horizontal*/}
          {/*    onPress={onPressPagination}*/}
          {/*  />*/}
          {/*</View>*/}
          {!controller.isHidden ? (
            <Button
              onPress={controller.onBookPressed}
              text={t('masterDetail:bookAVisit')}
            />
          ) : null}

          <View style={styles.reviewsRow}>
            <Text font={'I20'} color={'green'}>
              {t('masterDetail:reviews')}
            </Text>

            <View style={styles.ageSpecRow}>
              <Star />
              <Text font={'I14'}>{controller.specialist.rating}</Text>
            </View>
          </View>

          {/*<Pressable*/}
          {/*  style={styles.leaveFeedbackCard}*/}
          {/*  onPress={controller.onLeaveFeedbackPress}>*/}
          {/*  <Text font={'I14Semibold'} color={'green'} style={styles.leaveFeedbackTitle}>*/}
          {/*    {t('masterDetail:shareExperienceTitle')}*/}
          {/*  </Text>*/}
          {/*  <Text font={'I12'} color={'brownGrey'} style={styles.leaveFeedbackSubtitle}>*/}
          {/*    {t('masterDetail:shareExperienceSubtitle')}*/}
          {/*  </Text>*/}
          {/*  <View style={styles.leaveFeedbackStarsRow}>*/}
          {/*    {[1, 2, 3, 4, 5].map(i => (*/}
          {/*      <Star key={i} width={28} height={28} />*/}
          {/*    ))}*/}
          {/*  </View>*/}
          {/*</Pressable>*/}
          {controller.specialist.reviews.map((review, index) => (
            <ReviewCard
              key={index}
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

export default MasterDetail;

const styles = StyleSheet.create((theme, rt) => ({
  ageSpecRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  avatar: {
    aspectRatio: 1,
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 20,
    width: '100%',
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
    height: rt.screen.width - 2 * 16,
    width: rt.screen.width - 2 * 16,
  },
  loaderView: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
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
  reviewsRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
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
