import dayjs from 'dayjs';
import duration from 'dayjs/plugin/duration';

dayjs.extend(duration);

type MainTimeT = (key: 'hours' | 'minutes') => string;

/** Human-readable duration from total minutes (same rules as main visit cards). */
export const formatDurationMinutes = (
  totalMinutes: number,
  t: MainTimeT,
): string => {
  const safe = Math.max(0, Math.floor(totalMinutes));
  const d = dayjs.duration(safe, 'minutes');
  const hours = d.hours();
  const minutes = d.minutes();

  if (hours > 0 && minutes > 0) {
    return `${hours} ${t('hours')} ${minutes} ${t('minutes')}`;
  }

  if (hours > 0) {
    return `${hours} ${t('hours')}`;
  }

  return `${minutes} ${t('minutes')}`;
};
