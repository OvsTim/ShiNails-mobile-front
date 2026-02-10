import {useState} from 'react';
import NativeCalendar from '../../specs/NativeCalendar.ts';

const useCalendarEvents = () => {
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

  return {
    handleAddEvent,
    handleCheckPermission,
    handleRequestPermission,
    permissionStatus,
  };
};

export default useCalendarEvents;
