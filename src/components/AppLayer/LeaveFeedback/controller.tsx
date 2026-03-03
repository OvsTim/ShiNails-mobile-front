import {useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {useAppDispatch} from 'appRedux';
import {postReviewCreateWithAttachmentsRequest} from 'appRedux/thunks';
import {RootStackParamList} from 'navigation/paramList.ts';
import {Asset, launchImageLibrary} from 'react-native-image-picker';

const useLeaveFeedbackController = (
  params: RootStackParamList['LeaveFeedback'],
) => {
  const dispatch = useAppDispatch();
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
    const data = {
      comment,
      rating,
      appointmentId: params.order.id,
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

  const onPhotoAdd = () => {
    launchImageLibrary({mediaType: 'photo', selectionLimit: 10}).then(
      result => {
        if (result.assets) {
          setPhotos(prevState => [...prevState, ...result.assets]);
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
    photos,
    rating,
    recommend,
    setComment,
    setRating,
    setRecommend,
  };
};

export default useLeaveFeedbackController;
