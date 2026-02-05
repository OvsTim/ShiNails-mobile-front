import {useRef, useState} from 'react';
import {TouchableOpacity, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {QuizOption} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {quizAnswerRequest} from 'appRedux/thunks';
import {setQuizAnswer} from 'appRedux/UserDataSlice.ts';
import PageIndicator from 'AuthLayer/SignUpPager/PageIndicator.tsx';
import {Button, Text} from 'common/components';
import QuizPage from 'QuizLayer/Quiz/QuizPage.tsx';
import {useTranslation} from 'react-i18next';
import PagerView from 'react-native-pager-view';
import {StyleSheet} from 'react-native-unistyles';

const EMPTY = [];
const Quiz = () => {
  const [page, setPage] = useState(0);
  const pagerRef = useRef<PagerView>(null);
  const questions = useAppSelector(state => state.data.quizQuestions || EMPTY);
  const navigation = useNavigation();
  const {t, i18n} = useTranslation(['quiz']);
  const dispatch = useAppDispatch();
  console.log('questions:', JSON.stringify(questions));

  const answers = useAppSelector(state => state.data.quizAnswers || {});

  return (
    <View style={styles.container}>
      <PagerView
        ref={pagerRef}
        onPageSelected={event => {
          setPage(event.nativeEvent.position);
        }}
        style={styles.pagerView}
        initialPage={0}>
        {questions.map((it, index) => (
          <QuizPage
            data={it}
            index={index}
            answers={
              answers[it.id]
                ? {questionId: it.id, selectedOptions: answers[it.id]}
                : it.isMultiple
                ? {
                    questionId: it.id,
                    selectedOptions: [],
                  }
                : {
                    questionId: it.id,
                    selectedOptions: it.options.map(op => op.id),
                  }
            }
            onAnswerChange={a => {
              dispatch(setQuizAnswer(a));
            }}
          />
        ))}
      </PagerView>
      <PageIndicator
        type={'green'}
        containerStyle={styles.pageIndicator}
        page={page}
        size={questions.length}
      />

      <View style={styles.buttons}>
        <Button
          style={styles.button}
          text={t('continue')}
          onPress={() => {
            let currentQuestion = questions[page];
            let answer = answers[currentQuestion.id]
              ? {
                  questionId: currentQuestion.id,
                  selectedOptions: answers[currentQuestion.id],
                }
              : currentQuestion.isMultiple
              ? {
                  questionId: currentQuestion.id,
                  selectedOptions: [],
                }
              : {
                  questionId: currentQuestion.id,
                  selectedOptions: currentQuestion.options.map(
                    (op: QuizOption) => op.id,
                  ),
                };
            dispatch(quizAnswerRequest(answer));
            if (page < questions.length - 1) {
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

  pageIndicator: {
    position: 'absolute',
    top: rt.screen.height / 2.5 - 16,
  },
  pagerView: {
    flex: 1,
  },
  skip: {marginBottom: 8, marginTop: 26},
  skipTxt: {color: theme.text.green},
}));

export default Quiz;
