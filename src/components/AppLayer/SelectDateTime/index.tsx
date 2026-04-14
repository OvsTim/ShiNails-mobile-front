import {FC} from 'react';
import {Image, ScrollView, TouchableOpacity, View} from 'react-native';
import {StaticScreenProps} from '@react-navigation/core';
import {useNavigation} from '@react-navigation/native';
import useSelectDateTimeController from 'AppLayer/SelectDateTime/controller.tsx';
import {fonts, images} from 'assets';
import {Button, Text} from 'common/components';
import {RootStackParamList} from 'navigation/Navigator.tsx';
import {useTranslation} from 'react-i18next';
import DateTimePicker, {useDefaultStyles} from 'react-native-ui-datepicker';
import {StyleSheet} from 'react-native-unistyles';

type Props = StaticScreenProps<RootStackParamList['SelectDateTime']>;
const SelectDateTime: FC<Props> = ({route}: Props) => {
  const defaultStyles = useDefaultStyles();

  const {t, i18n} = useTranslation(['selectDateAndTime']);
  const navigation = useNavigation();
  const controller = useSelectDateTimeController();

  return (
    <ScrollView contentContainerStyle={styles.container}>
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
          date={controller.selected}
          monthCaptionFormat={'full'}
          onChange={({date}) => controller.setSelected(date)}
          styles={{
            ...defaultStyles,
            day_label: styles.dayTxt,
            month_selector_label: {...fonts.I14},
            selected: styles.calendarSelectedContainer,
            selected_label: styles.calendarSelectedLabel,
            today: styles.calendarTodayContainer,
            today_label: styles.calendarTodayLabel,
            weekday_label: {...fonts.I14, ...styles.calendarWeekday},
            year_selector_label: {...fonts.I14},
          }}
        />
      </View>
      <Text style={styles.title} font={'I14'}>
        {t('selectDateAndTime:time')}
      </Text>
      <View style={styles.timeRowContainer}>
        {!controller.slots.length && !controller.loading ? (
          <Text font={'I18'} color={'green'}>
            {t('selectDateAndTime:noTimeSlots')}
          </Text>
        ) : null}
        <View style={styles.timeRow}>
          {controller.slots.map(it => (
            <TouchableOpacity
              onPress={() => controller.setSelectedSlot(it)}
              key={it}
              style={
                controller.selectedSlot === it
                  ? styles.timeContainerSelected
                  : styles.timeContainer
              }>
              <Text
                font={'I14'}
                style={
                  controller.selectedSlot === it
                    ? styles.timeTextSelected
                    : styles.timeText
                }>
                {it}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
        {controller.selectedSlot ? (
          <Button
            loading={controller.validatingContinue}
            onPress={controller.onContinuePressed}
            style={styles.saveBtn}
            text={t('selectDateAndTime:save')}
          />
        ) : null}
      </View>
    </ScrollView>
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
  calendarTodayLabel: {
    color: theme.colors.text,
    ...fonts.I14,
  },
  calendarWeekday: {
    color: theme.text.brownGrey,
  },
  container: {
    alignItems: 'center',
    backgroundColor: theme.background.bg,
    paddingBottom: rt.insets.bottom + 16,
  },
  dayTxt: {
    color: theme.colors.text,
  },
  saveBtn: {
    marginVertical: 16,
    width: rt.screen.width - 32,
  },
  timeContainer: {
    alignItems: 'center',
    backgroundColor: theme.background.white,
    borderRadius: 10,

    justifyContent: 'center',
    width: (rt.screen.width - 32 - 24) / 5,
  },
  timeContainerSelected: {
    alignItems: 'center',
    backgroundColor: theme.text.green,
    borderRadius: 10,
    justifyContent: 'center',
    width: (rt.screen.width - 32 - 24) / 5,
  },
  timeRow: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    justifyContent: 'flex-start',
    marginLeft: 16,
    width: rt.screen.width - 32,
  },
  timeRowContainer: {
    alignItems: 'center',
  },
  timeText: {color: theme.text.black, marginHorizontal: 11, marginVertical: 13},
  timeTextSelected: {
    color: theme.text.white,
    marginHorizontal: 11,
    marginVertical: 13,
  },
  title: {
    alignSelf: 'flex-start',
    color: theme.text.brownGrey,
    margin: 16,
  },
}));
