import {FC} from 'react';
import {View} from 'react-native';
import {StaticScreenProps} from '@react-navigation/core';
import {Text} from 'common/components';
import {StyleSheet} from 'react-native-unistyles';

type Props = StaticScreenProps<{
  categoryId: number;
  serviceID: number;
}>;
const SelectDateTime: FC<Props> = ({route}: Props) => {
  return (
    <View style={styles.container}>
      <Text>SelectDateTime</Text>
    </View>
  );
};

export default SelectDateTime;

const styles = StyleSheet.create((theme, rt) => ({
  container: {
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    flex: 1,
    justifyContent: 'center',
  },
}));
