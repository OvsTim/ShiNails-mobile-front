import {FC, useState} from 'react';
import {Image, View} from 'react-native';
import {StaticScreenProps} from '@react-navigation/core';
import {unwrapResult} from '@reduxjs/toolkit';
import {useAppDispatch} from 'appRedux';
import {quizFinishRequest} from 'appRedux/thunks';
import {setPassedQuiz} from 'appRedux/UserDataSlice';
import {Button, Text} from 'common/components';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import {screenLog} from 'utils/logging';
import images from '../../../assets/images';

type Props = StaticScreenProps<undefined>;
const EndQuiz: FC<Props> = () => {
  const {t} = useTranslation(['quizEnd']);
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(false);

  const onSkipPressed = () => {
    setLoading(true);
    dispatch(quizFinishRequest())
      .then(unwrapResult)
      .then(_ => {
        dispatch(setPassedQuiz(true));
      })
      .catch(e => {
        screenLog.error(e);
      })
      .finally(() => setLoading(false));
  };

  return (
    <View style={styles.container}>
      <Image style={styles.image} source={images.end_quiz} />
      <Text font={'I20'} style={styles.title}>
        {t('quizEnd:title')}
      </Text>
      <Text font={'I12'} style={styles.subtitle}>
        {t('quizEnd:subtitle')}
      </Text>
      <Button
        loading={loading}
        onPress={onSkipPressed}
        style={styles.button}
        text={t('quizEnd:continue')}
      />
    </View>
  );
};

export default EndQuiz;

const styles = StyleSheet.create((theme, rt) => ({
  button: {
    bottom: rt.insets.bottom + 16,
    paddingHorizontal: 16,
    position: 'absolute',
    width: '100%',
  },
  container: {
    alignItems: 'center',
    flex: 1,
  },
  image: {
    borderBottomEndRadius: 20,
    borderBottomStartRadius: 20,
    height: (rt.screen.width / 360) * 465,
    width: '100%',
  },
  subtitle: {color: theme.text.brownGrey, marginTop: 12, textAlign: 'center'},
  title: {color: theme.text.green, marginTop: 20, textAlign: 'center'},
}));
