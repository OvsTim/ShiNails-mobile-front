import {View} from 'react-native';
import {ProgressDark} from 'common/components/Progress.tsx';
import {StyleSheet} from 'react-native-unistyles';

/** Placeholder until GET /api/v1/quiz/position completes (no quiz/tabs flash). */
const QuizPositionLoading = () => {
  return (
    <View style={styles.container}>
      <ProgressDark />
    </View>
  );
};

export default QuizPositionLoading;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
});
