import {FC, useEffect, useState} from 'react';
import {View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {Button, DialogView, Text} from 'common/components';
import TextInput from 'common/components/TextInput.tsx';
import {useAppSelector} from 'appRedux';
import {useTranslation} from 'react-i18next';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import {StyleSheet} from 'react-native-unistyles';
import {validateEmail} from 'utils/textUtils.ts';

type Props = {
  isVisible: boolean;
  onClose: () => void;
};

const GroupBookingRequestModal: FC<Props> = ({isVisible, onClose}) => {
  const {t} = useTranslation(['groupBooking']);
  const navigation = useNavigation();
  const profileEmail = useAppSelector(
    state => state.data.user?.email?.trim() ?? '',
  );

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [numberOfPeople, setNumberOfPeople] = useState('');
  const [comment, setComment] = useState('');

  useEffect(() => {
    if (!isVisible || !profileEmail) return;
    setEmail(prev => (prev.trim() === '' ? profileEmail : prev));
  }, [isVisible, profileEmail]);

  const peopleCount = parseInt(numberOfPeople.trim(), 10);
  const isValid =
    name.trim().length > 0 &&
    validateEmail(email.trim()) &&
    phoneNumber.trim().length > 0 &&
    Number.isFinite(peopleCount) &&
    peopleCount > 0;

  const onSelectLocation = () => {
    if (!isValid) return;
    onClose();
    navigation.navigate('SelectLocation', {
      forGroupBooking: true,
      groupBookingData: {
        comment: comment.trim(),
        email: email.trim(),
        name: name.trim(),
        numberOfPeople: peopleCount,
        phoneNumber: phoneNumber.trim(),
      },
    });
  };

  const handleClose = () => {
    onClose();
  };

  return (
    <DialogView
      isVisible={isVisible}
      modalStyle={styles.modal}
      onBackButtonPress={handleClose}
      onBackdropPress={handleClose}
      onSwipeComplete={handleClose}
      onModalHide={() => {}}
      swipeDirection={['down']}
      animationIn="slideInUp"
      animationOut="slideOutDown"
      avoidKeyboard={false}>
      <KeyboardAwareScrollView
        style={styles.keyboardView}
        contentContainerStyle={styles.scrollContent}
        enableAutomaticScroll
        enableOnAndroid
        extraScrollHeight={24}
        keyboardDismissMode="on-drag"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.cardWrap}>
          <View style={styles.card}>
            <View style={styles.header}>
              <Text font={'I22Semibold'} style={styles.title}>
                {t('groupBooking:requestGroupBooking')}
              </Text>
              <Text font={'I14'} style={styles.subtitle}>
                {t('groupBooking:modalSubtitle')}
              </Text>
            </View>
            <View style={styles.form}>
              <TextInput
                type="textBrown"
                placeholder={t('groupBooking:namePlaceholder')}
                value={name}
                onChangeText={setName}
                containerStyle={styles.input}
                autoCapitalize="words"
                returnKeyType="next"
              />
              <TextInput
                type="textBrown"
                placeholder={t('groupBooking:emailPlaceholder')}
                value={email}
                onChangeText={setEmail}
                containerStyle={styles.input}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                returnKeyType="next"
              />
              <TextInput
                type="textBrown"
                placeholder={t('groupBooking:phoneNumberPlaceholder')}
                value={phoneNumber}
                onChangeText={setPhoneNumber}
                containerStyle={styles.input}
                keyboardType="phone-pad"
                returnKeyType="next"
              />
              <TextInput
                type="textBrown"
                placeholder={t('groupBooking:numberOfPeoplePlaceholder')}
                value={numberOfPeople}
                onChangeText={setNumberOfPeople}
                containerStyle={styles.input}
                keyboardType="number-pad"
                returnKeyType="next"
              />
              <TextInput
                type="textBrown"
                placeholder={t('groupBooking:commentPlaceholder')}
                value={comment}
                onChangeText={setComment}
                multiline
                containerStyle={styles.commentInput}
                returnKeyType="done"
              />
            </View>
            <Button
              text={t('groupBooking:selectLocation')}
              onPress={onSelectLocation}
              disabled={!isValid}
            />
          </View>
        </View>
      </KeyboardAwareScrollView>
    </DialogView>
  );
};

export default GroupBookingRequestModal;

const styles = StyleSheet.create((theme, rt) => ({
  card: {
    backgroundColor: theme.background.white,
    borderRadius: 20,
    gap: 16,
    padding: 16,
    width: '100%',
  },
  cardWrap: {
    paddingHorizontal: 16,
    paddingTop: rt.insets.top + 50,
    width: '100%',
  },
  commentInput: {
    backgroundColor: '#F8F8EC',
    borderRadius: 16,
    minHeight: 86,
    paddingVertical: 20,
  },
  form: {
    gap: 10,
  },
  header: {
    gap: 12,
  },
  input: {
    backgroundColor: '#F8F8EC',
  },
  keyboardView: {
    width: '100%',
  },
  modal: {
    justifyContent: 'flex-start',
    margin: 0,
  },
  scrollContent: {
    flexGrow: 1,
  },
  subtitle: {
    color: theme.text.brownGrey,
    textAlign: 'center',
  },
  title: {
    color: theme.text.green,
    fontSize: 22,
    lineHeight: 26.4,
    textAlign: 'center',
  },
}));
