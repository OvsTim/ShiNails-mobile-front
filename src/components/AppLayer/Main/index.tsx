import {FC} from 'react';
import {ScrollView} from 'react-native';
import {StaticScreenProps} from '@react-navigation/core';
import {Button} from 'common/components';
import {StyleSheet} from 'react-native-unistyles';
import useMainController from './controller';

const Main: FC<StaticScreenProps<{}>> = () => {
  const {onLogoutPress, onPressApiDemo} = useMainController();

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Button text={'Примеры Api (aeroport)'} onPress={onPressApiDemo} />
      <Button text={'Выход из приложения'} onPress={onLogoutPress} />
    </ScrollView>
  );
};

export default Main;

const styles = StyleSheet.create((theme, rt) => ({
  container: {
    backgroundColor: theme.background.primary,
    gap: 16,
    padding: 16,
    paddingBottom: 16 + rt.insets.bottom,
  },
}));
