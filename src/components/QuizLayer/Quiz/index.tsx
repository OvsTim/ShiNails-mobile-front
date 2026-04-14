import {useEffect, useRef, useState} from 'react';
import {TouchableOpacity, View} from 'react-native';
import {useNavigation, usePreventRemove} from '@react-navigation/native';
import {unwrapResult} from '@reduxjs/toolkit';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {quizAnswerRequest} from 'appRedux/thunks';
import {markQuizSkipped, setQuizAnswer} from 'appRedux/UserDataSlice.ts';
import PageIndicator from 'AuthLayer/SignUpPager/PageIndicator.tsx';
import {Button, Text} from 'common/components';
import {ProgressDark} from 'common/components/Progress.tsx';
import QuizPage from 'QuizLayer/Quiz/QuizPage.tsx';
import {useTranslation} from 'react-i18next';
import PagerView from 'react-native-pager-view';
import {StyleSheet} from 'react-native-unistyles';
import {QUIZ_STAGES} from '../../../constants/quizStages';

const clampStageToPage = (stage: number | undefined) => {
  if (stage == null || stage < 1) {
    return 0;
  }

  if (stage > 4) {
    return 3;
  }

  return stage - 1;
};

const Quiz = () => {
  const navigation = useNavigation();
  const {i18n, t} = useTranslation(['quiz']);
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(false);

  const quizPosition = useAppSelector(state => state.data.quizPosition);
  const answers = useAppSelector(state => state.data.quizAnswers ?? {});

  const serverStage = quizPosition?.stage;
  const [page, setPage] = useState(() => clampStageToPage(serverStage));

  const pagerRef = useRef<PagerView>(null);

  useEffect(() => {
    const next = clampStageToPage(serverStage);
    setPage(next);
    pagerRef.current?.setPage(next);
  }, [serverStage]);

  const currentStageDef = QUIZ_STAGES[page];
  const currentStage = currentStageDef?.stage ?? 1;
  const selectedOptionIds = answers[currentStage] ?? [];
  const hasSelection = selectedOptionIds.length > 0;
  const rtl = i18n.dir() === 'rtl';

  const onSkipPressed = () => {
    dispatch(markQuizSkipped());
  };

  usePreventRemove(page !== 0, () => {
    pagerRef.current?.setPage(page - 1);
  });

  return (
    <View style={styles.container}>
      <PagerView
        key={serverStage ?? 'pending'}
        ref={pagerRef}
        initialPage={clampStageToPage(serverStage)}
        onPageSelected={event => {
          setPage(event.nativeEvent.position);
        }}
        scrollEnabled={false}
        style={styles.pagerView}>
        {QUIZ_STAGES.map((def, index) => (
          <QuizPage
            key={def.stage}
            index={index}
            rtl={rtl}
            selectedOptionIds={answers[def.stage] ?? []}
            stageDef={def}
            onSelectionChange={ids => {
              dispatch(
                setQuizAnswer({selectedOptionIds: ids, stage: def.stage}),
              );
            }}
          />
        ))}
      </PagerView>
      <PageIndicator
        containerStyle={styles.pageIndicator}
        page={page}
        size={QUIZ_STAGES.length}
        type={'green'}
      />

      <View style={styles.buttons}>
        <Button
          disabled={!hasSelection || loading}
          style={styles.button}
          text={t('continue')}
          onPress={() => {
            const def = QUIZ_STAGES[page];
            if (!def) {
              return;
            }

            const answerIds = answers[def.stage] ?? [];
            if (answerIds.length === 0) {
              return;
            }

            setLoading(true);
            dispatch(
              quizAnswerRequest({
                answer: answerIds,
                stage: def.stage,
              }),
            )
              .then(unwrapResult)
              .then(pos => {
                if (pos.stage === 5 || pos.success) {
                  navigation.navigate('EndQuiz');
                  return;
                }

                const nextPage = clampStageToPage(pos.stage);
                setPage(nextPage);
                pagerRef.current?.setPage(nextPage);
              })
              .finally(() => setLoading(false));
          }}
        />
        <TouchableOpacity
          disabled={loading}
          style={styles.skip}
          onPress={onSkipPressed}>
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
