import {useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {useAppDispatch} from 'appRedux';
import {createTicketWithAttachmentsRequest} from 'appRedux/thunks/profile';
import {Asset, launchImageLibrary} from 'react-native-image-picker';

const useCreateTicketController = () => {
  const dispatch = useAppDispatch();
  const [message, setMessage] = useState<string>('');
  const [photos, setPhotos] = useState<Asset[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const navigation = useNavigation();

  const onSubmit = () => {
    if (loading || !message.trim()) {
      return;
    }
    setLoading(true);
    dispatch(
      createTicketWithAttachmentsRequest({
        message: message.trim(),
        assets: photos,
      }),
    )
      .then(unwrapResult)
      .then(() => {
        navigation.goBack();
      })
      .catch(() => {
        setLoading(false);
      });
  };

  const onPhotoAdd = () => {
    launchImageLibrary({mediaType: 'photo', selectionLimit: 10}).then(
      result => {
        if (result.assets) {
          setPhotos(prev => [...prev, ...result.assets!]);
        }
      },
    );
  };

  const onPhotoDelete = (index: number) => {
    setPhotos(prev => prev.filter((_, i) => i !== index));
  };

  return {
    loading,
    message,
    onPhotoAdd,
    onPhotoDelete,
    onSubmit,
    photos,
    setMessage,
  };
};

export default useCreateTicketController;
