import {useCallback, useState} from 'react';
import {
  Image,
  NativeSyntheticEvent,
  ScrollView,
  TextInputContentSizeChangeEventData,
  TouchableOpacity,
  View,
} from 'react-native';
import {StaticScreenProps, useFocusEffect} from '@react-navigation/native';
import {RepeatOrder} from 'api/types';
import useLeaveFeedbackController from 'AppLayer/LeaveFeedback/controller.tsx';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {
  getServiceDetailRequest,
  getSpecialistsDetailRequest,
} from 'appRedux/thunks';
import {Button, NetworkImage, Text, TextInput} from 'common/components';
import dayjs from 'dayjs';
import {RootStackParamList} from 'navigation/paramList.ts';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import {getImagePath} from 'utils/images.ts';
import AddPhoto from '../../../assets/svg/AddPhoto.tsx';
import Close from '../../../assets/svg/Close.tsx';
import Star from '../../../assets/svg/Star.tsx';
import StarBrown from '../../../assets/svg/StarBrown.tsx';

type Props = StaticScreenProps<RootStackParamList['LeaveFeedback']>;

const NOTES_LINE_HEIGHT = 20;
const NOTES_VERTICAL_PADDING = 36;
const NOTES_INITIAL_LINES = 4;
const NOTES_MIN_HEIGHT =
  NOTES_LINE_HEIGHT * NOTES_INITIAL_LINES + NOTES_VERTICAL_PADDING;
const LeaveFeedback = ({route}: Props) => {
  const dispatch = useAppDispatch();
  const controller = useLeaveFeedbackController(route.params);
  const {t} = useTranslation(['leaveFeedback', 'masterDetail', 'main']);
  const [notesHeight, setNotesHeight] = useState(NOTES_MIN_HEIGHT);
  const specialistFromStore = useAppSelector(state =>
    controller.specialistId != null && state.data.specialistFullMap
      ? state.data.specialistFullMap[controller.specialistId]
      : undefined,
  );
  const specialist =
    controller.specialistId != null ? specialistFromStore : undefined;
  const serviceFromStore = useAppSelector(state =>
    controller.serviceId != null && state.data.serviceFullMap
      ? state.data.serviceFullMap[controller.serviceId]
      : undefined,
  );

  useFocusEffect(
    useCallback(() => {
      if (controller.specialistId != null && !specialistFromStore) {
        dispatch(getSpecialistsDetailRequest(controller.specialistId));
      }

      if (controller.serviceId != null && !serviceFromStore) {
        dispatch(getServiceDetailRequest(controller.serviceId));
      }
    }, [
      controller.serviceId,
      controller.specialistId,
      dispatch,
      serviceFromStore,
      specialistFromStore,
    ]),
  );

  const onNotesContentSizeChange = (
    e: NativeSyntheticEvent<TextInputContentSizeChangeEventData>,
  ) => {
    const contentHeight = e.nativeEvent.contentSize.height;
    setNotesHeight(
      Math.max(NOTES_MIN_HEIGHT, contentHeight + NOTES_VERTICAL_PADDING),
    );
  };

  const renderOrder = (order: RepeatOrder) => {
    return (
      <View style={styles.orderCard}>
        <Text font={'I14Semibold'}>
          {order.services.map(it => it.name).join(',')}
        </Text>
        <View style={styles.timeDurationRow}>
          <Text font={'I14'} style={styles.timeDurationText}>
            {order.services
              ? (() => {
                  const totalMinutes = order.services
                    .map(it => it.duration)
                    .reduce((a, c) => a + c, 0);
                  const d = dayjs.duration(totalMinutes, 'minutes');
                  const hours = d.hours();
                  const minutes = d.minutes();
                  if (hours > 0 && minutes > 0)
                    return `${hours} ${t('main:hours')} ${minutes} ${t(
                      'main:minutes',
                    )}`;
                  if (hours > 0) return `${hours} ${t('main:hours')}`;
                  return `${minutes} ${t('main:minutes')}`;
                })()
              : ''}
          </Text>
          <View style={styles.dot} />
          <Text font={'I14'} style={styles.timeDurationText}>
            {t('main:sar') +
              ' ' +
              order.services
                .map(it => parseInt(it.price, 10))
                .reduce((accumulator, currentValue) => {
                  return accumulator + currentValue;
                }, 0)}
          </Text>
        </View>
        <View style={styles.specRow}>
          <NetworkImage
            style={styles.specAvatar}
            source={{uri: getImagePath(order.specialist.photoUrl)}}
          />
          <View style={styles.specContent}>
            <Text font={'I14Semibold'}>{order.specialist.name}</Text>
            {/* <View style={styles.specDescRating}>
              <Text font={'I12'} color={'brownGrey'}>
                {order.specialist.title}
              </Text>
              <View style={styles.specRating}>
                <Text>{order.specialist.rating}</Text>
                <Star />
              </View>
            </View> */}
          </View>
        </View>
      </View>
    );
  };

  const renderMasterCard = () => (
    <View style={styles.orderCard}>
      <View style={styles.specRow}>
        <NetworkImage
          style={styles.specAvatar}
          source={{
            uri: specialist ? getImagePath(specialist.photoUrl) : '',
          }}
        />
        <View style={styles.specContent}>
          <Text font={'I14Semibold'}>{specialist?.name ?? ''}</Text>
          <View style={styles.specDescRating}>
            <Text font={'I12'} color={'brownGrey'}>
              {specialist?.title ?? ''}
            </Text>
            {specialist?.rating != null ? (
              <View style={styles.specRating}>
                <Text>{specialist.rating}</Text>
                <Star />
              </View>
            ) : null}
          </View>
        </View>
      </View>
    </View>
  );

  const renderServiceCard = () => (
    <View style={styles.orderCard}>
      <Text font={'I14Semibold'}>{serviceFromStore?.name ?? ''}</Text>
      {serviceFromStore?.description ? (
        <Text font={'I12'} color={'brownGrey'}>
          {serviceFromStore.description}
        </Text>
      ) : null}
      {serviceFromStore?.rating != null ? (
        <View style={styles.specRating}>
          <Text>{serviceFromStore.rating}</Text>
          <Star />
        </View>
      ) : null}
    </View>
  );

  const renderRating = () => {
    return (
      <View style={styles.ratingContainer}>
        <Text font={'I14Semibold'} color={'green'}>
          {t('leaveFeedback:rating')}
        </Text>
        <Text font={'I12'} color={'brownGrey'}>
          {t('leaveFeedback:rateYourVisit')}
        </Text>
        <View style={styles.rateRow}>
          {[1, 2, 3, 4, 5].map(it => {
            return (
              <TouchableOpacity
                key={it}
                onPress={() => controller.setRating(it)}>
                {controller.rating >= it ? (
                  <Star width={28} height={28} />
                ) : (
                  <StarBrown width={28} height={28} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  const renderReviewCommentary = () => {
    return (
      <View style={styles.reviewCommentaryContainer}>
        <Text font={'I14Semibold'} color={'green'}>
          {t('writeReviewTitle')}
        </Text>
        <Text font={'I12'} style={styles.reviewSubtitle} color={'brownGrey'}>
          {t('writeReviewSubtitle')}
        </Text>
        <TextInput
          multiline
          style={styles.notesText}
          value={controller.comment}
          onChangeText={controller.setComment}
          onContentSizeChange={onNotesContentSizeChange}
          containerStyle={[styles.notesContainer, {height: notesHeight}]}
          type={'textBrown'}
          placeholder={t('leaveFeedback:writeReviewPh')}
        />
      </View>
    );
  };

  const renderPhotoSelecy = () => {
    return (
      <View style={styles.photosContainer}>
        <Text font={'I14Semibold'} color={'green'}>
          {t('leaveFeedback:attachPhoto')}
        </Text>
        <Text font={'I12'} color={'brownGrey'} style={styles.photoSubtitle}>
          {t('leaveFeedback:attachPhotoSizeLimit')}
        </Text>
        <View style={styles.photosRow}>
          {controller.photos.map((it, index) => (
            <TouchableOpacity
              onPress={() => controller.onPhotoDelete(index)}
              key={it.uri}>
              <Image style={styles.asset} source={{uri: it.uri}} />
              <Close style={styles.close} />
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            style={styles.addBtnContainer}
            onPress={() => controller.onPhotoAdd()}>
            <AddPhoto />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const renderRecommended = () => {
    return (
      <View style={styles.recommendedContainer}>
        <Text font={'I14Semibold'} color={'green'}>
          {t('leaveFeedback:wouldYouRecommend')}
        </Text>
        <View style={styles.yesNoRow}>
          <Button
            containerStyle={styles.yesNoBtns}
            onPress={() => controller.setRecommend(true)}
            variant={controller.recommend === true ? 'filled' : 'outline'}
            text={t('leaveFeedback:yes')}
          />
          <Button
            containerStyle={styles.yesNoBtns}
            onPress={() => controller.setRecommend(false)}
            variant={controller.recommend === false ? 'filled' : 'outline'}
            text={t('leaveFeedback:no')}
          />
        </View>
      </View>
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {controller.order != null
        ? renderOrder(controller.order)
        : controller.serviceId != null
        ? renderServiceCard()
        : renderMasterCard()}
      {renderRating()}
      {renderReviewCommentary()}
      {renderPhotoSelecy()}
      {renderRecommended()}
      <Button
        loading={controller.loading}
        onPress={() => controller.onSubmit()}
        disabled={!controller.comment || controller.rating === 0}
        text={t('submitReview')}
      />
    </ScrollView>
  );
};

export default LeaveFeedback;

const styles = StyleSheet.create((theme, rt) => ({
  addBtnContainer: {
    alignItems: 'center',
    borderColor: theme.background.dividerLight,
    borderRadius: 4,
    borderWidth: 1,
    height: (rt.screen.width / 360) * 44,
    justifyContent: 'center',
    width: (rt.screen.width / 360) * 44,
  },
  asset: {
    borderRadius: 4,
    height: (rt.screen.width / 360) * 44,
    width: (rt.screen.width / 360) * 44,
  },
  close: {
    position: 'absolute',
    right: 3,
    top: 3,
  },
  container: {gap: 16, padding: 16, paddingBottom: 16 + rt.insets.bottom},
  dot: {
    backgroundColor: theme.text.brownGrey,
    borderRadius: 2,
    height: 4,
    width: 4,
  },
  notesContainer: {
    backgroundColor: theme.background.bg,
    borderRadius: 4,
  },
  notesText: {
    minHeight: NOTES_LINE_HEIGHT,
  },
  orderCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 20,
    gap: 8,
    padding: 16,
  },
  photoSubtitle: {
    marginTop: 4,
  },
  photosContainer: {
    alignItems: 'center',
    backgroundColor: theme.background.white,
    borderRadius: 20,
    gap: 8,
    padding: 16,
  },
  photosRow: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  rateRow: {
    flexDirection: 'row',
    gap: 4,
  },
  ratingContainer: {
    alignItems: 'center',
    backgroundColor: theme.background.white,
    borderRadius: 20,
    gap: 8,
    padding: 16,
  },
  recommendedContainer: {
    alignItems: 'center',
    backgroundColor: theme.background.white,
    borderRadius: 20,
    gap: 8,
    padding: 16,
  },
  reviewCommentaryContainer: {
    alignItems: 'center',
    backgroundColor: theme.background.white,
    borderRadius: 20,
    gap: 8,
    padding: 16,
  },
  reviewSubtitle: {
    textAlign: 'center',
  },
  specAvatar: {
    borderRadius: 44,
    height: 44,
    width: 44,
  },
  specContent: {
    gap: 8,
    marginTop: 4,
  },
  specDescRating: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '90%',
  },
  specRating: {
    flexDirection: 'row',
    gap: 5,
    marginTop: 4,
  },
  specRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  timeDurationRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  timeDurationText: {
    color: theme.text.brownGrey,
  },
  yesNoBtns: {
    height: 40,
    width: 72,
  },
  yesNoRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
  },
}));
