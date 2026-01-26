import {FC} from 'react';
import {View} from 'react-native';
import {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import {Text} from 'common/components';
import {StyleSheet} from 'react-native-unistyles';

const Profile: FC<BottomTabScreenProps<{}>> = () => {
  return (
    <View style={styles.container}>
      <Text font={'I20'}>{'ProfileScreen'}</Text>
    </View>
  );
};

export default Profile;

const styles = StyleSheet.create((theme, rt) => ({
  container: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
}));
