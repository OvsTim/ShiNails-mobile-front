import {useState} from 'react';
import {
  Image,
  NativeSyntheticEvent,
  ScrollView,
  TextInputContentSizeChangeEventData,
  TouchableOpacity,
  View,
} from 'react-native';
import useCreateTicketController from 'AppLayer/CreateTicket/controller.tsx';
import {useAppSelector} from 'appRedux';
import {Button, Text, TextInput} from 'common/components';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import {validateEmail} from 'utils/textUtils.ts';
import AddPhoto from '../../../assets/svg/AddPhoto.tsx';
import Close from '../../../assets/svg/Close.tsx';

const NOTES_LINE_HEIGHT = 20;
const NOTES_VERTICAL_PADDING = 36;
const NOTES_INITIAL_LINES = 4;
const NOTES_MIN_HEIGHT =
  NOTES_LINE_HEIGHT * NOTES_INITIAL_LINES + NOTES_VERTICAL_PADDING;

const CreateTicket = () => {
  const controller = useCreateTicketController();
  const {t} = useTranslation(['support']);
  const user = useAppSelector(state => state.data.user);
  const [notesHeight, setNotesHeight] = useState(NOTES_MIN_HEIGHT);

  const onNotesContentSizeChange = (
    e: NativeSyntheticEvent<TextInputContentSizeChangeEventData>,
  ) => {
    const contentHeight = e.nativeEvent.contentSize.height;
    setNotesHeight(
      Math.max(NOTES_MIN_HEIGHT, contentHeight + NOTES_VERTICAL_PADDING),
    );
  };

  const contactValue = user?.email || user?.phoneNumber || user?.name || '—';
  const isEmailValid =
    !controller.isAnonymous || !!validateEmail(controller.email.trim());

  return (
    <ScrollView contentContainerStyle={styles.container}>
      {/*<View style={styles.contactsCard}>*/}
      {/*  <Text font={'I14Semibold'} color={'black'}>*/}
      {/*    {t('contacts')}*/}
      {/*  </Text>*/}
      {/*  <Text font={'I14'} color={'black'} style={styles.contactValue}>*/}
      {/*    {contactValue}*/}
      {/*  </Text>*/}
      {/*</View>*/}

      {controller.isAnonymous && (
        <View style={styles.sectionCard}>
          <Text font={'I14Semibold'} color={'black'}>
            {t('anonymousEmailTitle')}
          </Text>
          <TextInput
            value={controller.email}
            onChangeText={controller.setEmail}
            keyboardType="email-address"
            textContentType="emailAddress"
            autoCapitalize="none"
            containerStyle={[styles.emailInput, styles.emailContainer]}
            placeholder={t('anonymousEmailPlaceholder')}
            type={'textBrown'}
          />
        </View>
      )}

      <View style={styles.sectionCard}>
        <Text font={'I14Semibold'} color={'black'}>
          {t('describeQuestion')}
        </Text>
        <Text font={'I14'} color={'brownGrey'} style={styles.sectionSubtitle}>
          {t('describeSubtitle')}
        </Text>
        <TextInput
          multiline
          style={styles.notesText}
          value={controller.message}
          onChangeText={controller.setMessage}
          onContentSizeChange={onNotesContentSizeChange}
          containerStyle={[styles.notesContainer, {height: notesHeight}]}
          type={'textBrown'}
          placeholder={t('describeQuestion')}
        />
      </View>

      <View style={styles.photosContainer}>
        <Text font={'I14Semibold'} color={'green'}>
          {t('attachPhoto')}
        </Text>
        <Text font={'I12'} color={'brownGrey'} style={styles.photoSubtitle}>
          {t('attachPhotoSizeLimit')}
        </Text>
        <Text font={'I12'} color={'brownGrey'} style={styles.photoSubtitle}>
          {t('attachPhotoSubtitle')}
        </Text>
        <View style={styles.photosRow}>
          {controller.photos.map((it, index) => (
            <TouchableOpacity
              onPress={() => controller.onPhotoDelete(index)}
              key={it.uri ?? index}>
              <Image style={styles.asset} source={{uri: it.uri}} />
              <Close style={styles.close} />
            </TouchableOpacity>
          ))}
          <TouchableOpacity
            style={styles.addBtnContainer}
            onPress={() => controller.onPhotoAdd()}>
            <AddPhoto />
          </TouchableOpacity>
        </View>
      </View>

      <Button
        loading={controller.loading}
        onPress={() => controller.onSubmit()}
        disabled={!controller.message.trim() || !isEmailValid}
        text={t('send')}
      />
    </ScrollView>
  );
};

export default CreateTicket;

const styles = StyleSheet.create((theme, rt) => ({
  addBtnContainer: {
    alignItems: 'center',
    borderColor: theme.background.dividerLight,
    borderRadius: 4,
    borderWidth: 1,
    height: (rt.screen.width / 360) * 44,
    justifyContent: 'center',
    width: (rt.screen.width / 360) * 44,
  },
  asset: {
    borderRadius: 4,
    height: (rt.screen.width / 360) * 44,
    width: (rt.screen.width / 360) * 44,
  },
  close: {
    position: 'absolute',
    right: 3,
    top: 3,
  },
  contactValue: {
    marginTop: 4,
  },
  contactsCard: {
    backgroundColor: theme.background.white,
    borderRadius: 20,
    gap: 12,
    padding: 16,
  },
  container: {
    gap: 16,
    padding: 16,
    paddingBottom: 16 + rt.insets.bottom,
  },
  emailContainer: {
    backgroundColor: theme.background.bg,
    borderRadius: 20,
  },
  emailInput: {
    marginTop: 8,
  },
  notesContainer: {
    backgroundColor: theme.background.bg,
    borderRadius: 20,
  },
  notesText: {
    minHeight: NOTES_LINE_HEIGHT,
  },
  photoSubtitle: {
    marginTop: 4,
  },
  photosContainer: {
    backgroundColor: theme.background.white,
    borderRadius: 20,
    gap: 8,
    padding: 16,
  },
  photosRow: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  sectionCard: {
    backgroundColor: theme.background.white,
    borderRadius: 20,
    gap: 12,
    padding: 16,
  },
  sectionSubtitle: {
    marginTop: 0,
  },
}));
