import { clinicHours, services, site, team, type PractitionerId, type ServiceId } from '../content.ts';

/** A calendar day in the clinic's time zone, "YYYY-MM-DD". */
export type Day = string;
/** The clinic's wall clock: its date, and minutes after midnight. */
export interface ClinicNow { day: Day; minutes: number }
export interface Slot { start: number; open: boolean; who: PractitionerId | null }

export const STEP = 30;
export const DAYS_AHEAD = 28;
/** Slots closer than this are no longer bookable online. */
const NOTICE = 120;

/** Formatters are slow to create on phones, so each one is made once. */
const formatters = new Map<string, Intl.DateTimeFormat>();
function formatter(options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = JSON.stringify(options);
  let made = formatters.get(key);
  if (!made) formatters.set(key, made = new Intl.DateTimeFormat('en-US', options));
  return made;
}

export function clinicNow(at: Date = new Date()): ClinicNow {
  const parts = formatter({
    timeZone: site.timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(at);
  const get = (type: string) => parts.find(p => p.type === type)!.value;
  return { day: `${get('year')}-${get('month')}-${get('day')}`, minutes: Number(get('hour')) * 60 + Number(get('minute')) };
}

const asDate = (day: Day) => new Date(`${day}T12:00:00Z`);
export const addDays = (day: Day, n: number): Day => new Date(asDate(day).getTime() + n * 86400000).toISOString().slice(0, 10);
export const weekday = (day: Day) => asDate(day).getUTCDay();

/** The nth (or last, n = -1) given weekday of a month, as a day of the month. */
function nthWeekday(year: number, month: number, dow: number, n: number): number {
  if (n > 0) return 1 + ((dow - new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 7) % 7) + (n - 1) * 7;
  const last = new Date(Date.UTC(year, month, 0));
  return last.getUTCDate() - ((last.getUTCDay() - dow + 7) % 7);
}

/** US holidays the clinic closes for. */
export function holiday(day: Day): string | null {
  const [y, m, d] = day.split('-').map(Number);
  if (m === 1 && d === 1) return "New Year's Day";
  if (m === 5 && d === nthWeekday(y, 5, 1, -1)) return 'Memorial Day';
  if (m === 7 && d === 4) return 'Independence Day';
  if (m === 9 && d === nthWeekday(y, 9, 1, 1)) return 'Labor Day';
  if (m === 11 && d === nthWeekday(y, 11, 4, 4)) return 'Thanksgiving';
  if (m === 12 && d === 25) return 'Christmas Day';
  return null;
}

/** Stable pseudo-random number in [0, 1), so the same slots look booked on every visit. */
function chance(seed: string): number {
  let x = 2166136261;
  for (let i = 0; i < seed.length; i++) x = Math.imul(x ^ seed.charCodeAt(i), 16777619);
  x = Math.imul(x ^ (x >>> 15), 2246822519);
  x = Math.imul(x ^ (x >>> 13), 3266489917);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

/** Whether a half hour of a practitioner's day is already taken by another (made-up) patient. */
const isTaken = (who: PractitionerId, day: Day, half: number) => chance(`${who}|${day}|${half}`) < 0.32;

function slotsFor(who: PractitionerId, service: ServiceId, day: Day, now: ClinicNow): Slot[] {
  const person = team.find(p => p.id === who)!;
  const length = services.find(s => s.id === service)!.minutes;
  const hours = person.hours[weekday(day)];
  if (!hours || !person.services.includes(service) || holiday(day) || day < now.day) return [];
  const slots: Slot[] = [];
  for (let start = hours[0]; start + length <= hours[1]; start += STEP) {
    if (start < person.lunch + 60 && start + length > person.lunch) continue;
    if (day === now.day && start < now.minutes + NOTICE) continue;
    let open = true;
    for (let t = start; t < start + length; t += STEP) if (isTaken(who, day, t)) open = false;
    slots.push({ start, open, who });
  }
  return slots;
}

/** Slots for one practitioner, or for "any": the first person free at each time. */
export function daySlots(service: ServiceId, who: PractitionerId | 'any', day: Day, now: ClinicNow): Slot[] {
  if (who !== 'any') return slotsFor(who, service, day, now);
  const byStart = new Map<number, Slot>();
  for (const person of team) {
    for (const slot of slotsFor(person.id, service, day, now)) {
      const seen = byStart.get(slot.start);
      if (!seen || (!seen.open && slot.open)) byStart.set(slot.start, slot);
    }
  }
  return [...byStart.values()].sort((a, b) => a.start - b.start);
}

export function nextOpening(service: ServiceId, who: PractitionerId | 'any', now: ClinicNow): { day: Day; slot: Slot } | null {
  for (let i = 0; i <= DAYS_AHEAD; i++) {
    const day = addDays(now.day, i);
    const slot = daySlots(service, who, day, now).find(s => s.open);
    if (slot) return { day, slot };
  }
  return null;
}

export function formatTime(minutes: number): string {
  const hour = Math.floor(minutes / 60);
  return `${hour % 12 || 12}:${String(minutes % 60).padStart(2, '0')} ${hour < 12 ? 'AM' : 'PM'}`;
}

export function formatDay(day: Day, options: Intl.DateTimeFormatOptions = { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }): string {
  return formatter({ ...options, timeZone: 'UTC' }).format(asDate(day));
}

/** "Open until 7:00 PM", "Closed today" and so on. */
export function openStatus(now: ClinicNow): string {
  const closedFor = holiday(now.day);
  if (closedFor) return `Closed today for ${closedFor}`;
  const hours = clinicHours[weekday(now.day)];
  if (!hours) return 'Closed today';
  if (now.minutes < hours[0]) return `Opens at ${formatTime(hours[0])} today`;
  if (now.minutes < hours[1]) return `Open until ${formatTime(hours[1])} today`;
  return 'Closed for the day';
}