import {useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {useAppDispatch} from 'appRedux';
import {postReviewCreateWithAttachmentsRequest} from 'appRedux/thunks';
import {useToast} from 'context';
import {RootStackParamList} from 'navigation/paramList.ts';
import {useTranslation} from 'react-i18next';
import {Asset, launchImageLibrary} from 'react-native-image-picker';
import {MAX_PHOTO_SIZE_BYTES} from 'utils/images';

function isOrderParams(
  params: RootStackParamList['LeaveFeedback'],
): params is {order: import('api/types').RepeatOrder} {
  return 'order' in params && params.order != null;
}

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

  const onSubmit = () => {
    if (loading) {
      return;
    }

    setLoading(true);
    const data = isOrderParams(params)
      ? {
          comment,
          rating,
          appointmentId: params.order.id,
          assets: photos,
          specialistId: params.order.specialist.id,
          ...(recommend !== null && {isRecommended: recommend}),
        }
      : {
          comment,
          rating,
          specialistId: params.specialistId,
          ...(params.appointmentId != null && {
            appointmentId: params.appointmentId,
          }),
          assets: photos,
          ...(recommend !== null && {isRecommended: recommend}),
        };

    dispatch(postReviewCreateWithAttachmentsRequest(data))
      .then(unwrapResult)
      .then(_ => {
        navigation.goBack();
      })
      .catch(err => {
        setLoading(false);
      });
  };

  const isOrderMode = isOrderParams(params);
  const order = isOrderMode ? params.order : undefined;
  const specialistId = !isOrderMode ? params.specialistId : undefined;

  const onPhotoAdd = () => {
    launchImageLibrary({mediaType: 'photo', selectionLimit: 10}).then(
      result => {
        if (result.assets) {
          const valid = result.assets.filter(
            asset =>
              asset.fileSize == null || asset.fileSize <= MAX_PHOTO_SIZE_BYTES,
          );
          const skipped = result.assets.length - valid.length;
          if (skipped > 0) {
            showToast(t('photoTooLarge'), 'error');
          }

          if (valid.length > 0) {
            setPhotos(prevState => [...prevState, ...valid]);
          }
        }
      },
    );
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
