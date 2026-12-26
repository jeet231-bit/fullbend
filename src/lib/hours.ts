import { clinicHours, dayNames } from '../content.ts';
import { formatTime } from './schedule.ts';

/** Opening hours for display, Monday first. */
export const weekHours = [1, 2, 3, 4, 5, 6, 0].map(d => {
  const open = clinicHours[d];
  return { day: dayNames[d], text: open ? `${formatTime(open[0])} to ${formatTime(open[1])}` : 'Closed' };
});
