import {useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {useAppDispatch} from 'appRedux';
import {postReviewCreateWithAttachmentsRequest} from 'appRedux/thunks';
import {useToast} from 'context';
import {RootStackParamList} from 'navigation/paramList.ts';
import {useTranslation} from 'react-i18next';
import {Asset, launchImageLibrary} from 'react-native-image-picker';
import {MAX_PHOTO_DIMENSION, MAX_PHOTO_SIZE_BYTES} from 'utils/images';

const isOrderParams = (
  params: RootStackParamList['LeaveFeedback'],
): params is {order: import('api/types').RepeatOrder} => {
  return 'order' in params && params.order != null;
};

const isServiceParams = (
  params: RootStackParamList['LeaveFeedback'],
): params is {
  serviceId: number;
  appointmentId?: number;
  specialistId?: number;
} => {
  return 'serviceId' in params && params.serviceId != null;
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

  const onSubmit = () => {
    if (loading) {
      return;
    }

    setLoading(true);
    const baseData = {
      comment,
      rating,
      assets: photos,
      ...(recommend !== null && {isRecommended: recommend}),
    };
    const data = isOrderParams(params)
      ? {
          ...baseData,
          appointmentId: params.order.id,
          specialistId: params.order.specialist.id,
        }
      : isServiceParams(params)
      ? {
          ...baseData,
          serviceId: params.serviceId,
          ...(params.appointmentId != null && {
            appointmentId: params.appointmentId,
          }),
          ...(params.specialistId != null && {
            specialistId: params.specialistId,
          }),
        }
      : {
          ...baseData,
          specialistId: params.specialistId,
          ...(params.appointmentId != null && {
            appointmentId: params.appointmentId,
          }),
        };

    dispatch(postReviewCreateWithAttachmentsRequest(data))
      .then(unwrapResult)
      .then(_ => {
        navigation.goBack();
      })
      .catch(() => {
        setLoading(false);
      });
  };

  const isOrderMode = isOrderParams(params);
  const isServiceMode = !isOrderMode && isServiceParams(params);
  const order = isOrderMode ? params.order : undefined;
  const specialistId =
    !isOrderMode && !isServiceMode
      ? params.specialistId
      : isServiceMode
      ? params.specialistId
      : undefined;
  const serviceId = isServiceMode ? params.serviceId : undefined;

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
    serviceId,
    setComment,
    setRating,
    setRecommend,
    specialistId,
  };
};

export default useLeaveFeedbackController;
