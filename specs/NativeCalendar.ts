import type {TurboModule} from 'react-native';
import {TurboModuleRegistry} from 'react-native';

export type CalendarPermissionStatus = 'granted' | 'denied' | 'undetermined';

export interface Spec extends TurboModule {
  checkPermission(): Promise<CalendarPermissionStatus>;
  requestPermission(): Promise<CalendarPermissionStatus>;
  addEvent(
    title: string,
    startDate: number,
    endDate: number,
    location?: string,
    notes?: string,
  ): Promise<void>;
  deleteEvent(startDate: number, endDate: number): Promise<void>;
}

export default TurboModuleRegistry.getEnforcing<Spec>('NativeCalendar');
