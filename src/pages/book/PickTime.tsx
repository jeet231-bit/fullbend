import { useState } from 'react';
import { Button } from '../../components/ui/button.tsx';
import { Calendar } from '../../components/ui/calendar.tsx';
import { ToggleGroup, ToggleGroupItem } from '../../components/ui/toggle-group.tsx';
import { practitionerById, team, type PractitionerId, type Service } from '../../content.ts';
import { addDays, DAYS_AHEAD, daySlots, formatDay, formatTime, holiday, nextOpening, type ClinicNow, type Day, type Slot } from '../../lib/schedule.ts';

interface Props {
  service: Service;
  who: PractitionerId | 'any';
  now: ClinicNow;
  /** The address named a time that is no longer open. */
  missed: boolean;
  pick: (day: Day, slot: Slot) => void;
  anyone: () => void;
}

// The calendar works in the visitor's own time zone, so only ever hand it plain calendar dates.
const toDate = (day: Day) => { const [y, m, d] = day.split('-').map(Number); return new Date(y, m - 1, d); };
const toDay = (date: Date): Day => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const PARTS = [
  { name: 'Morning', from: 0, to: 720 },
  { name: 'Afternoon', from: 720, to: 1020 },
  { name: 'Evening', from: 1020, to: 1440 },
];

/** The date and time pickers. Loaded with this step, not before. */
export default function PickTime({ service, who, now, missed, pick, anyone }: Props) {
  const last = addDays(now.day, DAYS_AHEAD);
  const [day, setDay] = useState<Day>(() => nextOpening(service.id, who, now)?.day ?? now.day);
  const slots = daySlots(service.id, who, day, now);
  const openOn = (date: Date) => {
    const d = toDay(date);
    return d < now.day || d > last ? 0 : daySlots(service.id, who, d, now).filter(s => s.open).length;
  };
  const person = who === 'any' ? null : practitionerById(who)!;
  const closed = holiday(day);

  return (
    <div>
      {missed && <p role="status" className="note mb-6">That time is no longer open. Here is what is.</p>}
      <div className="grid gap-10 md:grid-cols-2">
        <Calendar
          mode="single" required
          selected={toDate(day)} onSelect={date => setDay(toDay(date))}
          defaultMonth={toDate(day)} startMonth={toDate(now.day)} endMonth={toDate(last)}
          today={toDate(now.day)} disabled={date => !openOn(date)}
          labels={{
            labelDayButton: (date, modifiers) => `${formatDay(toDay(date), { weekday: 'long', month: 'long', day: 'numeric' })}, ${openOn(date) ? `${openOn(date)} open` : 'nothing open'}${modifiers.selected ? ', selected' : ''}`,
            labelNext: () => 'Next month',
            labelPrevious: () => 'Previous month',
          }}
        />
        <div aria-live="polite">
          <h2 className="!text-2xl md:flex md:h-11 md:items-center">{formatDay(day, { weekday: 'long', month: 'long', day: 'numeric' })}</h2>
          <p className="mt-1">All times are Central. Crossed-out times are booked.</p>
          {!slots.some(s => s.open) && <p className="mt-5">{closed ? `We are closed for ${closed}.` : 'Nothing is open on this day.'}</p>}
          <ToggleGroup type="single" value="" aria-label="Choose a time" onValueChange={value => { const slot = slots.find(s => String(s.start) === value); if (slot) pick(day, slot); }}>
            {PARTS.map(part => {
              const own = slots.filter(s => s.start >= part.from && s.start < part.to);
              return own.length > 0 && (
                <div key={part.name} className="mt-6">
                  <h3 className="!text-base">{part.name}</h3>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {own.map(s => (
                      <ToggleGroupItem key={s.start} value={String(s.start)} disabled={!s.open} aria-label={s.open ? undefined : `${formatTime(s.start)}, booked`}>{formatTime(s.start)}</ToggleGroupItem>
                    ))}
                  </div>
                </div>
              );
            })}
          </ToggleGroup>
        </div>
      </div>
      {person && team.filter(p => p.services.includes(service.id)).length > 1 && (
        <p className="mt-8">Can't find a time with {person.first}? <Button type="button" variant="link" onClick={anyone}>See everyone's openings</Button></p>
      )}
    </div>
  );
}
