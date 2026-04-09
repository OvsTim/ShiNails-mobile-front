import {View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import {Button, Text} from 'common/components';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';

const AddPaymentMethod = () => {
  const {t} = useTranslation(['addPaymentMethod']);
  const navigation = useNavigation();

  return (
    <View style={styles.unavailable}>
      <Text font={'I14'} color={'brownGrey'} style={styles.unavailableText}>
        {t('addPaymentMethod:unavailable')}
      </Text>
      <Button
        text={t('addPaymentMethod:back')}
        onPress={() => navigation.goBack()}
      />
    </View>
  );
};

export default AddPaymentMethod;

const styles = StyleSheet.create(theme => ({
  unavailable: {
    alignItems: 'center',
    backgroundColor: theme.background.bg,
    flex: 1,
    gap: 16,
    justifyContent: 'center',
    padding: 32,
  },
  unavailableText: {
    textAlign: 'center',
  },
}));
