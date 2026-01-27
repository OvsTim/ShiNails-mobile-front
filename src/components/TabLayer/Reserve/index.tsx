import {FC} from 'react';
import {View} from 'react-native';
import {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import {Text} from 'common/components';
import TabHint from 'navigation/TabHint.tsx';
import {StyleSheet} from 'react-native-unistyles';

const Reserve: FC<BottomTabScreenProps<{}>> = () => {
  return (
    <>
      <View style={styles.container}>
        <Text font={'I20'}>{'ReserveScreen'}</Text>
      </View>
      <TabHint index={1} />
    </>
  );
};

export default Reserve;

const styles = StyleSheet.create((theme, rt) => ({
  container: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
}));
