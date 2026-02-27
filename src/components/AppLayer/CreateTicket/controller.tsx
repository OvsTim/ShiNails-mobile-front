import {useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {useAppDispatch} from 'appRedux';
import {createTicketRequest} from 'appRedux/thunks';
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
    // Backend expects image URLs; no upload API in codebase yet – send empty array
    const imageUrls: string[] = [];
    dispatch(createTicketRequest({message: message.trim(), images: imageUrls}))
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
