import {TouchableOpacity, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import useEditServiceController from 'AppLayer/EditVisit/controller.ts';
import {Text} from 'common/components';
import dayjs from 'dayjs';
import {useTranslation} from 'react-i18next';
import {StyleSheet} from 'react-native-unistyles';
import MasterCard from 'TabLayer/Main/MasterCard.tsx';
import Calendar from '../../../assets/svg/Calendar.tsx';
import ChewroneLeft from '../../../assets/svg/ChewroneLeft.tsx';

const EditVisit = () => {
  const navigation = useNavigation();
  const {t} = useTranslation(['allServices']);
  const controller = useEditServiceController();

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={styles.selectTouchable}
        onPress={() => navigation.navigate('SelectDateTime')}>
        <View style={styles.calendarBackground}>
          <Calendar />
        </View>
        <Text font={'I14Semibold'} style={styles.selectDateTxt}>
          {dayjs(controller.editAppointmentDate).format('MMMM D, YYYY HH:mm')}
        </Text>
        <ChewroneLeft style={styles.icon} />
      </TouchableOpacity>
      {controller.editSelectedSpecialist ? (
        <MasterCard specialist={controller.editSelectedSpecialist} />
      ) : null}
    </View>
  );
};

export default EditVisit;

const styles = StyleSheet.create((theme, rt) => ({
  calendarBackground: {
    alignItems: 'center',
    backgroundColor: theme.background.white,
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  container: {},
  icon: {
    alignSelf: 'center',
    position: 'absolute',
    right: 0,
    top: 12,
    transform: [{rotate: '180deg'}],
  },
  selectDateTxt: {
    color: theme.text.green,
  },
  selectTouchable: {
    alignItems: 'center',
    borderBottomColor: '#F1EBDE',
    borderBottomWidth: 1,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
    paddingBottom: 16,
    marginHorizontal:16,
  },
}));
