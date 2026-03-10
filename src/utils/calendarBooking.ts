import type {RootState} from 'appRedux';
import NativeCalendar from '../../specs/NativeCalendar';
import dayjs from 'dayjs';

/**
 * Computes the first appointment date from booking state (same logic as ConfirmOrder).
 */
function getFirstBookingDate(state: RootState): string | null {
  const data = state.data;
  const isEdit = data.isEdit ?? false;
  const selectedServices = isEdit ? data.editServices : data.selectedServices;
  const appointmentDate = isEdit
    ? data.editAppointmentDate ?? ''
    : data.appointmentDate ?? '';
  const selectedVisitSlots = data.selectedVisitSlots ?? [];
  const selectedSpecialist = isEdit
    ? data.editSelectedSpecialist
    : data.selectedSpecialist;
  const date = appointmentDate ?? '';

  if (!selectedServices?.length) return null;

  let appointmentDates: string[];
  if (selectedVisitSlots.length > 0) {
    const slotsBySpecialistId = [...selectedVisitSlots].sort(
      (a, b) => a.specialistId - b.specialistId,
    );
    const singleSlotUseGlobalDate =
      selectedVisitSlots.length === 1 &&
      !(selectedVisitSlots[0].appointmentDate?.trim());
    appointmentDates = singleSlotUseGlobalDate
      ? date
        ? [date]
        : []
      : slotsBySpecialistId.map(s =>
          s.appointmentDate?.trim()
            ? s.appointmentDate
            : selectedVisitSlots.length === 1
              ? date
              : '',
        );
    appointmentDates = appointmentDates.filter(Boolean);
  } else {
    appointmentDates = date ? [date] : [];
  }

  if (appointmentDates.length === 0) return null;
  return appointmentDates[0];
}

/**
 * Adds the current booking to the device calendar. Uses Redux state for services, date, address.
 * Call before navigating to TabStack (after payment flow with or without 3DS).
 */
export async function addBookingToCalendarFromState(
  state: RootState,
  commentary?: string,
): Promise<void> {
  const data = state.data;
  const isEdit = data.isEdit ?? false;
  const selectedServices = isEdit ? data.editServices : data.selectedServices;
  const textAddress = data.textAddress;

  if (!selectedServices?.length) return;

  const dateForCalendar = getFirstBookingDate(state);
  if (!dateForCalendar) return;

  try {
    let granted =
      (await NativeCalendar.checkPermission()) === 'granted';
    if (!granted) await NativeCalendar.requestPermission();
    granted = (await NativeCalendar.checkPermission()) === 'granted';
    if (!granted) return;

    const title = selectedServices.map(s => s.name).join(', ');
    const startMs = dayjs(dateForCalendar).valueOf();
    const totalMinutes = selectedServices.reduce(
      (a, s) => a + s.duration,
      0,
    );
    const endMs = startMs + totalMinutes * 60 * 1000;

    await NativeCalendar.addEvent(
      title,
      startMs,
      endMs,
      textAddress ?? undefined,
      commentary || undefined,
    );
  } catch (_) {}
}
