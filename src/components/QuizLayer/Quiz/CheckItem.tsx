import {Platform, TouchableOpacity, View} from 'react-native';
import {Text} from 'common/components';
import {StyleSheet} from 'react-native-unistyles';
import CheckOff from '../../../assets/svg/CheckOff.tsx';
import CheckOn from '../../../assets/svg/CheckOn.tsx';
import RadioOff from '../../../assets/svg/RadioOff.tsx';
import RadioOn from '../../../assets/svg/RadioOn.tsx';

type Props = {
  isMultiple: boolean;
  label: string;
  onToggle: () => void;
  selected: boolean;
};

const CheckItem = ({isMultiple, label, onToggle, selected}: Props) => {
  return (
    <TouchableOpacity style={styles.container} onPress={onToggle}>
      <View style={styles.leading}>
        {isMultiple ? (
          selected ? (
            <CheckOn />
          ) : (
            <CheckOff />
          )
        ) : selected ? (
          <RadioOn />
        ) : (
          <RadioOff />
        )}
      </View>
      <Text
        style={isMultiple ? styles.captionMultiple : styles.caption}
        font={'I14'}>
        {label}
      </Text>
    </TouchableOpacity>
  );
};

export default CheckItem;

const styles = StyleSheet.create(theme => ({
  caption: {
    color: theme.text.black,
    flex: 1,
    flexShrink: 1,
    ...Platform.select({
      android: {includeFontPadding: false},
      default: {},
    }),
  },
  captionMultiple: {
    color: theme.text.black,
    flex: 1,
    flexShrink: 1,
    ...Platform.select({
      android: {includeFontPadding: false},
      default: {},
    }),
  },
  container: {
    alignItems: 'flex-start',
    alignSelf: 'flex-start',
    flexDirection: 'row',
    gap: 8,
    marginVertical: 4,
  },
  /** Keeps radio/check aligned to the first line; avoids vertical centering in a tall row */
  leading: {alignSelf: 'flex-start', justifyContent: 'flex-start'},
}));
