import {FC, useState} from 'react';
import {View} from 'react-native';
import {BottomTabScreenProps} from '@react-navigation/bottom-tabs';
import {Text, Button} from 'common/components';
import TabHint from 'navigation/TabHint.tsx';
import {StyleSheet} from 'react-native-unistyles';
import NativeCalendar from '../../../../specs/NativeCalendar';

const Main: FC<BottomTabScreenProps<{}>> = () => {
  const [permissionStatus, setPermissionStatus] = useState<string>('');
  const [addResult, setAddResult] = useState<string>('');

  const handleCheckPermission = async () => {
    try {
      const status = await NativeCalendar.checkPermission();
      setPermissionStatus(`Permission: ${status}`);
    } catch (e) {
      setPermissionStatus(`Error: ${(e as Error).message}`);
    }
  };

  const handleRequestPermission = async () => {
    try {
      const status = await NativeCalendar.requestPermission();
      setPermissionStatus(`After request: ${status}`);
    } catch (e) {
      setPermissionStatus(`Error: ${(e as Error).message}`);
    }
  };

  const handleAddEvent = async () => {
    setAddResult('');
    try {
      const now = Date.now();
      const oneHour = 60 * 60 * 1000;
      await NativeCalendar.addEvent(
        'ShiNails Demo Event',
        now,
        now + oneHour,
        'Demo Location',
        'Added from app example',
      );
      setAddResult('Event added to calendar');
    } catch (e) {
      setAddResult(`Error: ${(e as Error).message}`);
    }
  };

  return (
    <>
      <View style={styles.container}>
        <Text font={'I20'}>{'MainScreen'}</Text>
        <View style={styles.calendarSection}>
          <Text font={'I14'}>{'Calendar module example'}</Text>
          <Button text="Check permission" onPress={handleCheckPermission} />
          <Button text="Request permission" onPress={handleRequestPermission} />
          <Button text="Add event to calendar" onPress={handleAddEvent} />
          {permissionStatus ? (
            <Text font={'I14'} style={styles.status}>
              {permissionStatus}
            </Text>
          ) : null}
          {addResult ? (
            <Text font={'I14'} style={styles.status}>
              {addResult}
            </Text>
          ) : null}
        </View>
      </View>
      <TabHint index={0} />
    </>
  );
};

export default Main;

const styles = StyleSheet.create((theme, rt) => ({
  calendarSection: {
    alignItems: 'center',
    marginTop: 24,
  },
  container: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  status: {
    marginTop: 8,
    textAlign: 'center',
  },
}));
