import { startTransition, useEffect, useState } from 'react';
import { clinicNow, type ClinicNow } from './schedule.ts';

/** The time in Austin. Null in the prebuilt HTML and on first render, so the two always match. */
export function useClinicNow(): ClinicNow | null {
  const [now, setNow] = useState<ClinicNow | null>(null);
  useEffect(() => {
    const update = () => startTransition(() => setNow(clinicNow()));
    update();
    const timer = setInterval(update, 60000);
    return () => clearInterval(timer);
  }, []);
  return now;
}
