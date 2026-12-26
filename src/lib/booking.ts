import { useSyncExternalStore } from 'react';
import type { PractitionerId, ServiceId } from '../content.ts';
import type { Day } from './schedule.ts';

/** The visitor's pretend booking. It lives in this browser tab only and is gone when the tab closes. */
export interface Booking {
  service: ServiceId;
  who: PractitionerId;
  day: Day;
  start: number;
  firstName: string;
  status: 'booked' | 'moved' | 'cancelled';
}

const KEY = 'fullbend-booking';
const listeners = new Set<() => void>();
let raw: string | null = null;
let booking: Booking | null = null;

function read(): Booking | null {
  let stored: string | null = raw;
  try { stored = sessionStorage.getItem(KEY); } catch { /* Storage is blocked: keep the copy in memory. */ }
  if (stored !== raw) {
    raw = stored;
    try { booking = stored ? JSON.parse(stored) : null; } catch { booking = null; }
  }
  return booking;
}

export function saveBooking(next: Booking) {
  booking = next;
  raw = JSON.stringify(next);
  try { sessionStorage.setItem(KEY, raw); } catch { /* Memory only. */ }
  listeners.forEach(fn => fn());
}

export function useBooking(): Booking | null {
  return useSyncExternalStore(
    fn => { listeners.add(fn); return () => listeners.delete(fn); },
    read,
    () => null,
  );
}
