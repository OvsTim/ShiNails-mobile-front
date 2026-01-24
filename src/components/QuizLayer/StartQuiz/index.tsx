import {StaticScreenProps} from '@react-navigation/core';
import {StyleSheet, withUnistyles} from 'react-native-unistyles';
import SwipeButton from 'rn-swipe-button';
import {FC} from 'react';
import {useTranslation} from 'react-i18next';
import StartAuth from 'AuthLayer/StartAuth';
import {Image, ImageBackground, TouchableOpacity, View} from 'react-native';
import images from '../../../assets/images';
import {Button, Text} from 'common/components';
import {setPassedOnboarding} from 'appRedux/UserDataSlice.ts';
import {useNavigation} from '@react-navigation/native';


type Props = StaticScreenProps<undefined>;
const StartQuiz: FC<Props> = () => {
  const {t} = useTranslation(['quizStart']);
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <Image style={styles.image} source={images.quiz_start} />
      <Text font={'I20'} style={styles.title}>
        {t('quizStart:title')}
      </Text>
      <View style={styles.buttons} >
      <Button
          onPress={() => navigation.navigate('EndQuiz')}
        text={t('quizStart:continue')}
      />
        <TouchableOpacity style={styles.button}>
          <Text font={'I14'} style={styles.skipTxt}>{t('quizStart:skip')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  )
}

export default StartQuiz;
const styles = StyleSheet.create((theme, rt) => ({
  button: {
    width: '100%',
    alignSelf:'center',
    alignItems: 'center',
    marginTop:26,
  },
  skipTxt:{
    color: theme.text.green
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
  subtitle: {color: theme.text.brownGrey, marginTop: 12, textAlign: 'center'},
  title: {color: theme.text.green, marginTop: 20, textAlign: 'center'},

}))
