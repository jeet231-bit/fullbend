import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clinicHours, services, team } from '../content.ts';
import { addDays, clinicNow, daySlots, formatDay, formatTime, holiday, nextOpening, openStatus, weekday } from './schedule.ts';

const now = { day: '2027-01-04', minutes: 0 }; // a Monday

test('clinic time is Central, in winter and summer', () => {
  assert.deepEqual(clinicNow(new Date('2027-01-05T03:30:00Z')), { day: '2027-01-04', minutes: 21 * 60 + 30 });
  assert.deepEqual(clinicNow(new Date('2027-07-05T05:00:00Z')), { day: '2027-07-05', minutes: 0 });
});

test('dates and times read the American way', () => {
  assert.equal(formatTime(0), '12:00 AM');
  assert.equal(formatTime(12 * 60 + 30), '12:30 PM');
  assert.equal(formatTime(19 * 60), '7:00 PM');
  assert.equal(formatDay('2027-01-04'), 'Monday, January 4, 2027');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
});

test('holidays', () => {
  assert.equal(holiday('2026-11-26'), 'Thanksgiving');
  assert.equal(holiday('2027-05-31'), 'Memorial Day');
  assert.equal(holiday('2027-09-06'), 'Labor Day');
  assert.equal(holiday('2027-01-04'), null);
  assert.deepEqual(daySlots('evaluation', 'any', '2027-01-01', { day: '2026-12-28', minutes: 0 }), []);
});

test('every slot fits working hours, clinic hours and lunch', () => {
  for (const p of team) for (const id of p.services) for (let i = 0; i < 28; i++) {
    const day = addDays(now.day, i);
    const length = services.find(s => s.id === id)!.minutes;
    for (const { start } of daySlots(id, p.id, day, now)) {
      const own = p.hours[weekday(day)]!;
      const clinic = clinicHours[weekday(day)]!;
      assert.ok(start >= Math.max(own[0], clinic[0]) && start + length <= Math.min(own[1], clinic[1]));
      assert.ok(start + length <= p.lunch || start >= p.lunch + 60);
    }
  }
});

test('every service has a practitioner, an opening and some booked slots', () => {
  for (const s of services) {
    assert.ok(nextOpening(s.id, 'any', now), s.id);
    const week = Array.from({ length: 7 }, (_, i) => daySlots(s.id, 'any', addDays(now.day, i), now)).flat();
    assert.ok(week.some(x => x.open) && week.some(x => !x.open), s.id);
  }
});

test('"any" is open exactly when someone is, and names that person', () => {
  for (const slot of daySlots('evaluation', 'any', '2027-01-05', now)) {
    const free = team.filter(p => daySlots('evaluation', p.id, '2027-01-05', now).some(s => s.start === slot.start && s.open));
    assert.equal(slot.open, free.length > 0);
    if (slot.open) assert.ok(free.some(p => p.id === slot.who));
  }
});

test('same-day slots need two hours of notice, and past days are empty', () => {
  assert.ok(daySlots('evaluation', 'any', now.day, { day: now.day, minutes: 600 }).every(s => s.start >= 720));
  assert.deepEqual(daySlots('evaluation', 'any', '2027-01-04', { day: '2027-01-05', minutes: 0 }), []);
});

test('opening status', () => {
  assert.equal(openStatus({ day: '2027-01-04', minutes: 480 }), 'Open until 7:00 PM today');
  assert.equal(openStatus({ day: '2027-01-03', minutes: 480 }), 'Closed today');
  assert.equal(openStatus({ day: '2026-12-25', minutes: 480 }), 'Closed today for Christmas Day');
});