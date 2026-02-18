import {useState} from 'react';
import {
  Image,
  NativeSyntheticEvent,
  ScrollView,
  TextInputContentSizeChangeEventData,
  TouchableOpacity,
  View,
} from 'react-native';
import {StaticScreenProps} from '@react-navigation/core';
import {RepeatOrder} from 'api/types';
import useLeaveFeedbackController from 'AppLayer/LeaveFeedback/controller.tsx';
import {Text, TextInput} from 'common/components';
import dayjs from 'dayjs';
import {RootStackParamList} from 'navigation/paramList.ts';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import {getImagePath} from 'utils/images.ts';
import Star from '../../../assets/svg/Star.tsx';
import StarBrown from '../../../assets/svg/StarBrown.tsx';

type Props = StaticScreenProps<RootStackParamList['LeaveFeedback']>;

const NOTES_LINE_HEIGHT = 20;
const NOTES_VERTICAL_PADDING = 36;
const NOTES_INITIAL_LINES = 4;
const NOTES_MIN_HEIGHT =
  NOTES_LINE_HEIGHT * NOTES_INITIAL_LINES + NOTES_VERTICAL_PADDING;
const LeaveFeedback = ({route}: Props) => {
  const controller = useLeaveFeedbackController(route.params);
  const {t} = useTranslation(['leaveFeedback', 'masterDetail', 'main']);
  const [notesHeight, setNotesHeight] = useState(NOTES_MIN_HEIGHT);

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
          <Image
            style={styles.specAvatar}
            source={{uri: getImagePath(order.specialist.photoUrl)}}
          />
          <View style={styles.specContent}>
            <Text font={'I14Semibold'}>{order.specialist.name}</Text>
            <View style={styles.specRating}>
              <Text>{order.specialist.rating}</Text>
              <Star />
            </View>
          </View>
        </View>
      </View>
    );
  };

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

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {renderOrder(route.params.order)}
      {renderRating()}
      {renderReviewCommentary()}
    </ScrollView>
  );
};

export default LeaveFeedback;

const styles = StyleSheet.create((theme, rt) => ({
  container: {gap: 16, padding: 16},
  dot: {
    backgroundColor: theme.text.brownGrey,
    borderRadius: 2,
    height: 4,
    width: 4,
  },
  orderCard: {
    backgroundColor: theme.colors.card,
    borderRadius: 20,
    gap: 8,
    padding: 16,
  },
  notesContainer: {
    backgroundColor: theme.background.bg,
    borderRadius: 4,
  },
  rateRow: {
    flexDirection: 'row',
    gap: 4,
  },
  notesText: {
    minHeight: NOTES_LINE_HEIGHT,
  },
  ratingContainer: {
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
  },
  specRating: {
    flexDirection: 'row',
    gap: 5,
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
}));
