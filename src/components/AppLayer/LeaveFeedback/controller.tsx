import {useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {RepeatOrder} from 'api/types';
import {useAppDispatch} from 'appRedux';
import {postReviewCreateWithAttachmentsRequest} from 'appRedux/thunks';
import {useToast} from 'context';
import {RootStackParamList} from 'navigation/paramList.ts';
import {useTranslation} from 'react-i18next';
import {Asset, launchImageLibrary} from 'react-native-image-picker';
import {MAX_PHOTO_DIMENSION, MAX_PHOTO_SIZE_BYTES} from 'utils/images';

const isOrderParams = (
  params: RootStackParamList['LeaveFeedback'],
): params is {order: RepeatOrder} => {
  return 'order' in params && params.order != null;
};

const useLeaveFeedbackController = (
  params: RootStackParamList['LeaveFeedback'],
) => {
  const dispatch = useAppDispatch();
  const {showToast} = useToast();
  const {t} = useTranslation(['leaveFeedback']);
  const [rating, setRating] = useState<number>(0);
  const [comment, setComment] = useState<string>('');
  const [photos, setPhotos] = useState<Asset[]>([]);
  const [recommend, setRecommend] = useState<boolean | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const navigation = useNavigation();

  const bookingId = isOrderParams(params)
    ? params.order.id
    : params.appointmentId;

  const onSubmit = () => {
    if (loading) {
      return;
    }

    setLoading(true);
    const willRecomend = recommend ?? false;

    dispatch(
      postReviewCreateWithAttachmentsRequest({
        bookingId,
        comment,
        rating,
        willRecomend,
        assets: photos,
      }),
    )
      .then(unwrapResult)
      .then(_ => {
        navigation.goBack();
      })
      .catch(() => {
        setLoading(false);
      });
  };

  const order = isOrderParams(params) ? params.order : undefined;
  const specialistId = isOrderParams(params)
    ? params.order.specialist.id
    : params.specialistId;

  const onPhotoAdd = () => {
    launchImageLibrary({
      assetRepresentationMode: 'compatible',
      maxHeight: MAX_PHOTO_DIMENSION,
      maxWidth: MAX_PHOTO_DIMENSION,
      mediaType: 'photo',
      quality: 0.8,
      selectionLimit: 10,
    }).then(result => {
      if (result.assets) {
        const valid = result.assets.filter(
          asset =>
            typeof asset.fileSize === 'number' &&
            asset.fileSize <= MAX_PHOTO_SIZE_BYTES,
        );
        const skipped = result.assets.length - valid.length;
        if (skipped > 0) {
          showToast(t('photoTooLarge'), 'error');
        }

        if (valid.length > 0) {
          setPhotos(prevState => [...prevState, ...valid]);
        }
      }
    });
  };

  const onPhotoDelete = (index: number) => {
    setPhotos(prevState =>
      prevState.filter((_, photoIndex) => photoIndex !== index),
    );
  };

  return {
    comment,
    loading,
    onPhotoAdd,
    onPhotoDelete,
    onSubmit,
    order,
    photos,
    rating,
    recommend,
    setComment,
    setRating,
    setRecommend,
    specialistId,
  };
};

export default useLeaveFeedbackController;
