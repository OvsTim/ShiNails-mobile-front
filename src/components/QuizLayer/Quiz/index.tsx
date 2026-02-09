import {useRef, useState} from 'react';
import {TouchableOpacity, View} from 'react-native';
import {useNavigation, usePreventRemove} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {QuizOption} from 'api/types';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {quizAnswerRequest, quizFinishRequest} from 'appRedux/thunks';
import {
  setPassedQuiz,
  setQuizAnswer,
  setQuizPage,
} from 'appRedux/UserDataSlice.ts';
import PageIndicator from 'AuthLayer/SignUpPager/PageIndicator.tsx';
import {Button, Text} from 'common/components';
import {ProgressDark} from 'common/components/Progress.tsx';
import QuizPage from 'QuizLayer/Quiz/QuizPage.tsx';
import {useTranslation} from 'react-i18next';
import PagerView from 'react-native-pager-view';
import {StyleSheet} from 'react-native-unistyles';
import {screenLog} from 'utils/logging';

const EMPTY = [];
const Quiz = () => {
  const passedPage = useAppSelector(state =>
    state.data.quizPage !== undefined ? state.data.quizPage : -1,
  );

  const pagerRef = useRef<PagerView>(null);
  const questions = useAppSelector(state => state.data.quizQuestions || EMPTY);
  const [page, setPage] = useState(
    questions[passedPage + 1] ? passedPage + 1 : 0,
  );

  const navigation = useNavigation();
  const {t, i18n} = useTranslation(['quiz']);
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(false);

  const answers = useAppSelector(state => state.data.quizAnswers || {});
  const onSkipPressed = () => {
    // setLoading(true);
    // dispatch(quizFinishRequest())
    //   .then(unwrapResult)
    //   .then(_ => {
    //     dispatch(setPassedQuiz(true));
    //   })
    //   .catch(e => {
    //     screenLog.error(e);
    //   })
    //   .finally(() => setLoading(false));
    dispatch(setPassedQuiz(true));
  };

  usePreventRemove(page !== 0, ({data}) => {
    pagerRef.current?.setPage(page - 1);
  });

  return (
    <View style={styles.container}>
      <PagerView
        ref={pagerRef}
        onPageSelected={event => {
          setPage(event.nativeEvent.position);
        }}
        style={styles.pagerView}
        scrollEnabled={false}
        initialPage={page}>
        {questions.map((it, index) => (
          <QuizPage
            key={it.id}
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
            dispatch(setQuizPage(page));

            if (page < questions.length - 1) {
              console.log('page', page);
              dispatch(setQuizPage(page));
              pagerRef.current?.setPage(page + 1);
              setPage(prevState => prevState + 1);
            } else {
              navigation.navigate('EndQuiz');
            }
          }}
        />
        <TouchableOpacity style={styles.skip} onPress={onSkipPressed}>
          {loading ? (
            <ProgressDark />
          ) : (
            <Text font={'I14'} style={styles.skipTxt}>
              {t('skip')}
            </Text>
          )}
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
