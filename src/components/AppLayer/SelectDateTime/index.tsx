import {FC, useState} from 'react';
import {Image, TouchableOpacity, View} from 'react-native';
import {StaticScreenProps} from '@react-navigation/core';
import {useNavigation} from '@react-navigation/native';
import {fonts, images} from 'assets';
import {Button, Text} from 'common/components';
import {useTranslation} from 'react-i18next';
import DateTimePicker, {
  DateType,
  useDefaultStyles,
} from 'react-native-ui-datepicker';
import {StyleSheet} from 'react-native-unistyles';

type Props = StaticScreenProps<{
  categoryId: number;
  serviceID: number;
}>;

const mockSelectedTime = [
  '10:00',
  '11:00',
  '12:00',
  '13:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
  '19:00',
  '20:00',
  '21:00',
  '22:00',
];
const SelectDateTime: FC<Props> = ({route}: Props) => {
  const defaultStyles = useDefaultStyles();
  const [selected, setSelected] = useState<DateType>(new Date());
  const {t, i18n} = useTranslation(['selectDateAndTime']);
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <Text style={styles.title} font={'I14'}>
        {t('selectDateAndTime:date')}
      </Text>
      <View style={styles.calendarContainer}>
        <DateTimePicker
          minDate={new Date()}
          weekdaysFormat={'min'}
          locale={i18n.language}
          navigationPosition={'right'}
          disableMonthPicker
          disableYearPicker
          mode="single"
          components={{
            IconNext: (
              <Image source={images.arrow_right} style={styles.calendarIcon} />
            ),
            IconPrev: (
              <Image source={images.arrow_left} style={styles.calendarIcon} />
            ),
          }}
          date={selected}
          monthCaptionFormat={'full'}
          onChange={({date}) => setSelected(date)}
          styles={{
            ...defaultStyles,
            month_selector_label: {...fonts.I14},
            selected: styles.calendarSelectedContainer,
            selected_label: styles.calendarSelectedLabel,
            today: styles.calendarTodayContainer,
            weekday_label: {...fonts.I14, ...styles.calendarWeekday},
            year_selector_label: {...fonts.I14},
          }}
        />
      </View>
      <Text style={styles.title} font={'I14'}>
        {t('selectDateAndTime:time')}
      </Text>
      <View style={styles.timeRowContainer}>
        <View style={styles.timeRow}>
          {mockSelectedTime.map(it => (
            <TouchableOpacity key={it} style={styles.timeContainer}>
              <Text font={'I14'} style={styles.timeText}>
                {it}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        <Button
          onPress={() => navigation.navigate('SelectLocation')}
          style={styles.saveBtn}
          text={t('selectDateAndTime:save')}
        />
      </View>
    </View>
  );
};

export default SelectDateTime;

const styles = StyleSheet.create((theme, rt) => ({
  calendarContainer: {
    backgroundColor: theme.background.white,
    borderRadius: 20,
    margin: 16,
    padding: 16,
  },
  calendarIcon: {
    height: 16,
    width: 16,
  },
  calendarSelectedContainer: {
    backgroundColor: theme.background.green,
    borderRadius: 30,
  },
  calendarSelectedLabel: {color: theme.text.white, ...fonts.I14},
  calendarTodayContainer: {
    backgroundColor: theme.background.white,
  },
  calendarWeekday: {
    color: theme.text.brownGrey,
  },
  container: {
    alignItems: 'center',
    backgroundColor: theme.background.bg,
  },
  saveBtn: {
    marginVertical: 16,
    width: rt.screen.width - 32,
  },
  timeContainer: {backgroundColor: theme.background.white, borderRadius: 10},
  timeRow: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    width: '100%',
  },
  timeRowContainer: {
    alignItems: 'center',
  },
  timeText: {color: theme.text.black, marginHorizontal: 11, marginVertical: 13},
  title: {
    alignSelf: 'flex-start',
    color: theme.text.brownGrey,
    margin: 16,
  },
}));
