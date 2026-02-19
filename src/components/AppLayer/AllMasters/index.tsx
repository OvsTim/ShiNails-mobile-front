import {FlatList, View} from 'react-native';
import useAllMastersController from 'AppLayer/AllMasters/controller.tsx';
import {Button, Text} from 'common/components';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import MasterCard from 'TabLayer/Main/MasterCard.tsx';
import {ProgressDark} from 'common/components/Progress.tsx';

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

  const renderEmpty = () => {
    return (
      <View style={styles.loader}>
        <ProgressDark/>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <FlatList
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        data={controller.list}
        renderItem={({item}) => <MasterCard isAllMasters specialist={item} />}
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
  caring: {
    color: theme.text.green,
  },
  container: {
    flex:1,
  },
  loader: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  continueBtn: {
    bottom: rt.insets.bottom + 16,
    position: 'absolute',
    alignSelf: 'center',
    width: rt.screen.width - 32,
  },
  header: {
    gap: 12,
    marginTop: 12,
    paddingHorizontal: 16,
  },
  subtitle: {
    color: theme.text.brownGrey,

  },
}));
