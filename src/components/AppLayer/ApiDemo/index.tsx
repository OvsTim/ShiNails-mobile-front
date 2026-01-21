import {FC} from 'react';
import {FlatList, View} from 'react-native';
import {StaticScreenProps} from '@react-navigation/core';
import {Button, Text} from 'common/components';
import {StyleSheet} from 'react-native-unistyles';
import useApiDemoController from './controller';

type Props = StaticScreenProps<undefined>;

const ApiDemo: FC<Props> = () => {
  const {onPressLoad, loading, posts} = useApiDemoController();

  return (
    <FlatList
      ListHeaderComponent={
        <View style={styles.header}>
          <Button
            style={styles.button}
            text={'Загрузить список'}
            disabled={!!loading && loading !== 'good'}
            loading={loading === 'good'}
            onPress={() => onPressLoad('good')}
          />
          <Button
            style={styles.button}
            text={'Загрузить список(error)'}
            disabled={!!loading && loading !== 'bad'}
            loading={loading === 'bad'}
            onPress={() => onPressLoad('bad')}
          />
          <Button
            style={styles.button}
            text={'Загрузить список(validation error)'}
            disabled={!!loading && loading !== 'validation'}
            loading={loading === 'validation'}
            onPress={() => onPressLoad('validation')}
          />
        </View>
      }
      data={posts}
      contentContainerStyle={styles.container}
      renderItem={({item}) => (
        <View style={styles.item}>
          <Text font={'SF22'}>{item?.title ?? '-'}</Text>
          <Text font={'SF17'}>{item?.body ?? '-'}</Text>
        </View>
      )}
    />
  );
};

export default ApiDemo;

const styles = StyleSheet.create((theme, rt) => ({
  button: {
    height: 48,
  },
  container: {
    backgroundColor: theme.background.primary,
    flexGrow: 1,
    gap: 16,
    padding: 16,
    paddingBottom: rt.insets.bottom + 16,
  },
  header: {
    flex: 1,
    gap: 8,
  },
  item: {
    borderRadius: 8,
    borderWidth: 1,
    gap: 8,
    padding: 8,
  },
}));
