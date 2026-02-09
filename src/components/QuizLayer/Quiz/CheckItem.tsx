import {TouchableOpacity, View} from 'react-native';
import {QuizOption} from 'api/types';
import {Text} from 'common/components';
import {StyleSheet} from 'react-native-unistyles';
import CheckOff from '../../../assets/svg/CheckOff.tsx';
import CheckOn from '../../../assets/svg/CheckOn.tsx';
import RadioOff from '../../../assets/svg/RadioOff.tsx';
import RadioOn from '../../../assets/svg/RadioOn.tsx';

type Props = {
  question: QuizOption;
  value: boolean;
  isMultiple: boolean;
  onChange: (value: boolean) => void;
};

const CheckItem = ({question, value, onChange, isMultiple}: Props) => {
  return (
    <TouchableOpacity style={styles.container} onPress={() => onChange(!value)}>
      {isMultiple ? (
        value === true ? (
          <View style={styles.radioFix}>
            <RadioOn />
          </View>
        ) : (
          <View style={styles.radioFix}>
            <RadioOff />
          </View>
        )
      ) : value === true ? (
        <CheckOn />
      ) : (
        <CheckOff />
      )}
      <Text
        style={isMultiple ? styles.captionMultiple : styles.caption}
        font={'I14'}>
        {question.text}
      </Text>
    </TouchableOpacity>
  );
};

export default CheckItem;

const styles = StyleSheet.create((theme, rt) => ({
  caption: {color: theme.text.black, marginTop: 3, width: '90%'},
  captionMultiple: {color: theme.text.black, width: '90%'},
  container: {
    alignItems: 'flex-start',
    alignSelf: 'flex-start',
    flexDirection: 'row',
    gap: 8,
    marginVertical: 4,
  },
  radioFix: {marginTop: 2},
}));
