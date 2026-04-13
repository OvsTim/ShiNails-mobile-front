import {FC, useCallback, useEffect, useState} from 'react';
import {ScrollView, TouchableOpacity, View} from 'react-native';
import {StaticScreenProps} from '@react-navigation/core';
import {useAppDispatch, useAppSelector} from 'appRedux';
import {selectUserNotificationSettings} from 'appRedux/selectors/profile';
import {patchUserNotificationSettingsRequest} from 'appRedux/thunks';
import {Text} from 'common/components';
import {RootStackParamList} from 'navigation/Navigator';
import {useTranslation} from 'react-i18next';
import {Switch} from 'react-native-switchery';
import {useUnistyles} from 'react-native-unistyles';
import {StyleSheet} from 'react-native-unistyles';

type Props = StaticScreenProps<RootStackParamList['Notifications']>;

type NotificationKey = 'orderUpdates' | 'promotionalOffers' | 'visitReminders';

const NOTIFICATION_KEYS: NotificationKey[] = [
  'orderUpdates',
  'promotionalOffers',
  'visitReminders',
];

const Notifications: FC<Props> = () => {
  const {t} = useTranslation(['notifications']);
  const {theme} = useUnistyles();
  const dispatch = useAppDispatch();
  const settings = useAppSelector(selectUserNotificationSettings);
  const [orderUpdates, setOrderUpdates] = useState(settings.orders);
  const [promotionalOffers, setPromotionalOffers] = useState(settings.promos);
  const [visitReminders, setVisitReminders] = useState(settings.reminders);

  useEffect(() => {
    setOrderUpdates(settings.orders);
    setPromotionalOffers(settings.promos);
    setVisitReminders(settings.reminders);
  }, [settings.orders, settings.promos, settings.reminders]);

  const values = {orderUpdates, promotionalOffers, visitReminders};
  const setters: Record<NotificationKey, (value: boolean) => void> = {
    orderUpdates: setOrderUpdates,
    promotionalOffers: setPromotionalOffers,
    visitReminders: setVisitReminders,
  };

  const handleSwitchChange = useCallback(
    (key: NotificationKey, value: boolean) => {
      setters[key](value);
      const nextOrderUpdates = key === 'orderUpdates' ? value : orderUpdates;
      const nextPromotionalOffers =
        key === 'promotionalOffers' ? value : promotionalOffers;
      const nextVisitReminders =
        key === 'visitReminders' ? value : visitReminders;
      dispatch(
        patchUserNotificationSettingsRequest({
          orders: Boolean(nextOrderUpdates),
          promos: Boolean(nextPromotionalOffers),
          reminders: Boolean(nextVisitReminders),
        }),
      );
    },
    [dispatch, orderUpdates, promotionalOffers, visitReminders],
  );

  const activeColor = theme.background.dividerLight;
  const inactiveColor = theme.background.green;
  const thumbColor = theme.background.white;

  return (
    <View style={styles.root}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.list}>
          {NOTIFICATION_KEYS.map((key, index) => (
            <TouchableOpacity
              key={key}
              onPress={() => handleSwitchChange(key, !values[key])}
              style={[
                styles.row,
                index < NOTIFICATION_KEYS.length - 1 && styles.rowBorder,
              ]}
              activeOpacity={0.7}>
              <Text font={'I14Semibold'} style={styles.label}>
                {t(`notifications:${key}`)}
              </Text>
              <Switch
                value={values[key]}
                onValueChange={value => handleSwitchChange(key, value)}
                activeColor={activeColor}
                inactiveColor={inactiveColor}
                thumbColor={thumbColor}
                size="small"
              />
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};

export default Notifications;

const styles = StyleSheet.create((theme, rt) => ({
  content: {
    flexGrow: 1,
    paddingBottom: 100 + rt.insets.bottom,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  label: {
    color: theme.text.black,
  },
  list: {
    overflow: 'hidden',
  },
  root: {
    backgroundColor: theme.background.bg,
    flex: 1,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  rowBorder: {
    borderBottomColor: theme.background.dividerLight,
    borderBottomWidth: 1,
  },
  scroll: {
    flex: 1,
  },
}));
