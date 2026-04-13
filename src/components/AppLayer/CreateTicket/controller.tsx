import {useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {useAppDispatch} from 'appRedux';
import {createTicketWithAttachmentsRequest} from 'appRedux/thunks/profile';
import {useToast} from 'context';
import {useIsAnonymous} from 'hooks/useIsAnonymous.ts';
import {useTranslation} from 'react-i18next';
import {Asset, launchImageLibrary} from 'react-native-image-picker';
import {MAX_PHOTO_DIMENSION, MAX_PHOTO_SIZE_BYTES} from 'utils/images';
import {validateEmail} from 'utils/textUtils.ts';

const useCreateTicketController = () => {
  const dispatch = useAppDispatch();
  const {showToast} = useToast();
  const {t} = useTranslation(['support']);
  const [message, setMessage] = useState<string>('');
  const [photos, setPhotos] = useState<Asset[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [email, setEmail] = useState<string>('');
  const isAnonymous = useIsAnonymous();
  const navigation = useNavigation();

  const onSubmit = () => {
    if (loading || !message.trim()) {
      return;
    }

    const trimmedEmail = email.trim();
    if (isAnonymous && !validateEmail(trimmedEmail)) {
      showToast(t('anonymousEmailInvalid'), 'error');
      return;
    }

    setLoading(true);
    dispatch(
      createTicketWithAttachmentsRequest({
        assets: photos,
        email: isAnonymous ? trimmedEmail : undefined,
        message: message.trim(),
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
    launchImageLibrary({
      assetRepresentationMode: 'compatible',
      maxHeight: MAX_PHOTO_DIMENSION,
      maxWidth: MAX_PHOTO_DIMENSION,
      mediaType: 'photo',
      quality: 0.8,
      selectionLimit: 10,
    }).then(
      result => {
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
    email,
    isAnonymous,
    loading,
    message,
    onPhotoAdd,
    onPhotoDelete,
    onSubmit,
    photos,
    setEmail,
    setMessage,
  };
};

export default useCreateTicketController;
