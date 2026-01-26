import {TouchableOpacity} from 'react-native';
import {Text} from 'common/components';
import {StyleSheet} from 'react-native-unistyles';
import CheckOff from '../../../assets/svg/CheckOff.tsx';
import CheckOn from '../../../assets/svg/CheckOn.tsx';

type Props = {
  question: string;
  value: boolean;
  onChange: (value: boolean) => void;
};

const CheckItem = ({question, value, onChange}: Props) => {
  return (
    <TouchableOpacity style={styles.container} onPress={() => onChange(!value)}>
      {value === true ? <CheckOn /> : <CheckOff />}
      <Text style={styles.caption} font={'I14'}>
        {question}
      </Text>
    </TouchableOpacity>
  );
};

export default CheckItem;

const styles = StyleSheet.create((theme, rt) => ({
  caption: {color: theme.text.black, marginTop: 3, width: '90%'},
  container: {
    alignItems: 'flex-start',
    alignSelf: 'flex-start',
    flexDirection: 'row',
    gap: 8,
    marginVertical: 4,
  },
}));
