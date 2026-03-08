import {FlatList, View} from 'react-native';
import {QuizAnswerRequest, QuizQuestion} from 'api/types';
import {NetworkImage, Text} from 'common/components';
import CheckItem from 'QuizLayer/Quiz/CheckItem.tsx';
import {StyleSheet} from 'react-native-unistyles';
import {getImagePath} from 'utils/images.ts';

type Props = {
  data: QuizQuestion;
  index: number;
  answers: QuizAnswerRequest;
  onAnswerChange: (answer: QuizAnswerRequest) => void;
};

const QuizPage = ({index, data, answers, onAnswerChange}: Props) => {
  return (
    <View style={styles.containerPage} key={index}>
      <NetworkImage
        style={styles.headerImage}
        source={{uri: getImagePath(data.imageUrl)}}
      />
      <Text style={styles.txtTitle} font={'I20'}>
        {data.title}
      </Text>
      <FlatList
        style={styles.flatlist}
        data={data.options}
        renderItem={({item}) => (
          <CheckItem
            isMultiple={data.isMultiple}
            question={item}
            value={answers.selectedOptions.includes(item.id)}
            onChange={value => {
              let oldOptions = answers.selectedOptions;

              if (data.isMultiple) {
                onAnswerChange({
                  questionId: data.id,
                  selectedOptions: [item.id],
                });
              } else if (value === true) {
                onAnswerChange({
                  questionId: data.id,
                  selectedOptions: [...oldOptions, item.id],
                });
              } else {
                let newOptions = [...oldOptions.filter(it => it !== item.id)];
                onAnswerChange({
                  questionId: data.id,
                  selectedOptions: newOptions,
                });
              }
            }}
          />
        )}
      />
    </View>
  );
};

export default QuizPage;

const styles = StyleSheet.create((theme, rt) => ({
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
  txtTitle: {
    alignSelf: 'center',
    color: theme.text.green,
    marginHorizontal: 25,
    marginTop: 20,
    textAlign: 'center',
  },
}));
