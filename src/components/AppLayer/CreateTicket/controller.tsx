import {useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {useAppDispatch} from 'appRedux';
import {createTicketWithAttachmentsRequest} from 'appRedux/thunks/profile';
import {Asset, launchImageLibrary} from 'react-native-image-picker';
import {useToast} from 'context';
import {useTranslation} from 'react-i18next';
import {MAX_PHOTO_SIZE_BYTES} from 'utils/images';

const useCreateTicketController = () => {
  const dispatch = useAppDispatch();
  const {showToast} = useToast();
  const {t} = useTranslation(['support']);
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
          const valid = result.assets.filter(
            asset =>
              asset.fileSize == null ||
              asset.fileSize <= MAX_PHOTO_SIZE_BYTES,
          );
          const skipped = result.assets.length - valid.length;
          if (skipped > 0) {
            showToast(t('photoTooLarge'), 'error');
          }
          if (valid.length > 0) {
            setPhotos(prev => [...prev, ...valid]);
          }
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
