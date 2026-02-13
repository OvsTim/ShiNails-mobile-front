import {FlatList, View} from 'react-native';
import useAllMastersController from 'AppLayer/AllMasters/controller.tsx';
import {Button, Text} from 'common/components';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import MasterCard from 'TabLayer/Main/MasterCard.tsx';

const AllMasters = () => {
  const controller = useAllMastersController();
  const {t} = useTranslation(['allMasters']);

  const renderHeader = () => {
    return (
      <View style={styles.header}>
        <Text style={styles.subtitle} font={'I14'}>
          {t('allMasters:subtitle')}
        </Text>
        <Text style={styles.caring} font={'I20'}>
          {t('allMasters:caringMasters')}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        ListHeaderComponent={renderHeader}
        data={controller.list}
        renderItem={({item}) => <MasterCard specialist={item} />}
      />
      {controller.selectedSpecialist ? (
        <Button
          onPress={controller.onContinuePressed}
          style={styles.continueBtn}
          text={t('allMasters:continue')}
        />
      ) : null}
    </View>
  );
};

export default AllMasters;

const styles = StyleSheet.create((theme, rt) => ({
  caring: {},
  container: {
    flex:1,
  },
  continueBtn: {
    bottom: rt.insets.bottom + 16,
    position: 'absolute',
    width: rt.screen.width - 32,
  },
  header: {
    gap: 12,
    marginTop: 12,
    paddingHorizontal: 16,
  },
  subtitle: {},
}));
