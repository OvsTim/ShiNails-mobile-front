import {useRef, useState} from 'react';
import {FlatList, Image, TouchableOpacity, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import PageIndicator from 'AuthLayer/SignUpPager/PageIndicator.tsx';
import {Button, Text} from 'common/components';
import CheckItem from 'QuizLayer/Quiz/CheckItem.tsx';
import {useTranslation} from 'react-i18next';
import PagerView from 'react-native-pager-view';
import {StyleSheet} from 'react-native-unistyles';
import images from '../../../assets/images';

type PageData = {
  title: string;
  questions: string[];
};

const Quiz = () => {
  const [page, setPage] = useState(0);
  const pagerRef = useRef<PagerView>(null);
  const navigation = useNavigation();
  const {t, i18n} = useTranslation(['quiz']);
  const data: PageData[] = [
    {
      questions: [
        t('caption_1_1'),
        t('caption_1_2'),
        t('caption_1_3'),
        t('caption_1_4'),
      ],
      title: t('title_1'),
    },
    {
      questions: [t('caption_2_1'), t('caption_2_2'), t('caption_2_3')],
      title: t('title_2'),
    },
    {
      questions: [
        t('caption_3_1'),
        t('caption_3_2'),
        t('caption_3_3'),
        t('caption_3_4'),
        t('caption_3_5'),
        t('caption_3_6'),
        t('caption_3_7'),
      ],
      title: t('title_3'),
    },
    {
      questions: [
        t('caption_4_1'),
        t('caption_4_2'),
        t('caption_4_3'),
        t('caption_4_4'),
      ],
      title: t('title_4'),
    },
  ];
  return (
    <View style={styles.container}>
      <PagerView
        ref={pagerRef}
        onPageSelected={event => {
          setPage(event.nativeEvent.position);
        }}
        style={styles.pagerView}
        initialPage={0}>
        {data.map((it, index) => (
          <View style={styles.containerPage} key={index}>
            <Image style={styles.headerImage} source={images.quiz} />
            <Text style={styles.txtTitle} font={'I20'}>
              {it.title}
            </Text>
            <FlatList
              style={styles.flatlist}
              data={it.questions}
              renderItem={({item}) => (
                <CheckItem question={item} value={true} onChange={() => {}} />
              )}
            />
          </View>
        ))}
      </PagerView>
      <PageIndicator
        type={'green'}
        containerStyle={styles.pageIndicator}
        page={page}
        size={data.length}
      />

      <View style={styles.buttons}>
        <Button
          style={styles.button}
          text={t('continue')}
          onPress={() => {
            if (page < data.length - 1) {
              pagerRef.current?.setPage(page + 1);
              setPage(prevState => prevState + 1);
            } else {
              navigation.navigate('EndQuiz');
            }
          }}
        />
        <TouchableOpacity
          style={styles.skip}
          onPress={() => navigation.navigate('EndQuiz')}>
          <Text font={'I14'} style={styles.skipTxt}>
            {t('skip')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create((theme, rt) => ({
  button: {
    paddingHorizontal: 16,
    width: '100%',
  },
  buttons: {
    alignItems: 'center',
    marginBottom: rt.insets.bottom + 16,
    width: '100%',
  },
  container: {
    flex: 1,
  },
  containerPage: {
    alignItems: 'center',
    flex: 1,
  },
  flatlist: {
    paddingHorizontal: 32,
    width: '100%',
  },
  headerImage: {
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    height: rt.screen.height / 2.5,
    width: '100%',
  },
  pageIndicator: {
    position: 'absolute',
    top: rt.screen.height / 2.5 - 16,
  },
  pagerView: {
    flex: 1,
  },
  skip: {marginBottom: 8, marginTop: 26},
  skipTxt: {color: theme.text.green},
  txtTitle: {
    alignSelf: 'center',
    color: theme.text.green,
    marginHorizontal: 25,
    marginTop: 20,
    textAlign: 'center',
  },
}));

export default Quiz;
