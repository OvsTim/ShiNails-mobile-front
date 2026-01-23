import {FC} from 'react';
import {Image, View} from 'react-native';
import {StaticScreenProps} from '@react-navigation/core';
import {useAppDispatch} from 'appRedux';
import {setPassedOnboarding} from 'appRedux/UserDataSlice.ts';
import {Button, Text} from 'common/components';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import images from '../../../assets/images';

type Props = StaticScreenProps<undefined>;

const Book: FC<Props> = () => {
  const {t} = useTranslation(['makeBook']);
  const dispatch = useAppDispatch();

  return (
    <View style={styles.container}>
      <Image style={styles.image} source={images.book_background} />
      <Text font={'I20'} style={styles.title}>
        {t('makeBook:title')}
      </Text>
      <Text font={'I12'} style={styles.subtitle}>
        {t('makeBook:subtitle')}
      </Text>
      <Button
        onPress={() => dispatch(setPassedOnboarding(true))}
        style={styles.button}
        text={t('makeBook:book')}
      />
    </View>
  );
};

export default Book;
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
