import {FC, useEffect} from 'react';
import {Image, TouchableOpacity, View} from 'react-native';
import {StaticScreenProps} from '@react-navigation/core';
import {useNavigation} from '@react-navigation/native';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {markQuizSkipped} from 'appRedux/UserDataSlice.ts';
import {Button, Text} from 'common/components';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import images from '../../../assets/images';

type Props = StaticScreenProps<undefined>;
const StartQuiz: FC<Props> = () => {
  const {t} = useTranslation(['quizStart']);
  const navigation = useNavigation();
  const dispatch = useAppDispatch();

  const quizPosition = useAppSelector(state => state.data.quizPosition);

  useEffect(() => {
    const pos = quizPosition;
    if (pos != null && (pos.stage === 5 || pos.success)) {
      navigation.navigate('EndQuiz');
    }
  }, [navigation, quizPosition]);

  const onSkipPressed = () => {
    dispatch(markQuizSkipped());
  };

  return (
    <View style={styles.container}>
      <Image style={styles.image} source={images.quiz_start} />
      <Text font={'I20'} style={styles.title}>
        {t('quizStart:title')}
      </Text>
      <View style={styles.buttons}>
        <Button
          onPress={() => navigation.navigate('Quiz')}
          text={t('quizStart:continue')}
        />
        <TouchableOpacity style={styles.button} onPress={onSkipPressed}>
          <Text font={'I14'} style={styles.skipTxt}>
            {t('quizStart:skip')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default StartQuiz;
const styles = StyleSheet.create((theme, rt) => ({
  button: {
    alignItems: 'center',
    alignSelf: 'center',
    marginTop: 26,
    width: '100%',
  },
  buttons: {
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
  skipTxt: {
    color: theme.text.green,
  },
  subtitle: {color: theme.text.brownGrey, marginTop: 12, textAlign: 'center'},
  title: {color: theme.text.green, marginTop: 20, textAlign: 'center'},
}));
