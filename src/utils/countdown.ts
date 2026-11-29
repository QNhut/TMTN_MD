export type EventStatus = 'upcoming' | 'ongoing' | 'ended';

export interface CountdownState {
  status: EventStatus;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  totalRemainingMs: number;
}

const MS_PER_SECOND = 1000;
const MS_PER_MINUTE = MS_PER_SECOND * 60;
const MS_PER_HOUR = MS_PER_MINUTE * 60;
const MS_PER_DAY = MS_PER_HOUR * 24;

/**
 * Computes real-time remaining duration or active/ended event status
 * against explicit timezone-qualified ISO start/end timestamps.
 */
export function getCountdownState(
  nowMs: number,
  startIso: string,
  endIso: string,
): CountdownState {
  const startMs = Date.parse(startIso);
  const endMs = Date.parse(endIso);

  if (Number.isNaN(startMs) || Number.isNaN(endMs)) {
    throw new Error('Invalid event ISO timestamp');
  }

  if (nowMs >= endMs) {
    return {
      status: 'ended',
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalRemainingMs: 0,
    };
  }

  if (nowMs >= startMs) {
    return {
      status: 'ongoing',
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      totalRemainingMs: 0,
    };
  }

  const diff = startMs - nowMs;
  const days = Math.floor(diff / MS_PER_DAY);
  const hours = Math.floor((diff % MS_PER_DAY) / MS_PER_HOUR);
  const minutes = Math.floor((diff % MS_PER_HOUR) / MS_PER_MINUTE);
  const seconds = Math.floor((diff % MS_PER_MINUTE) / MS_PER_SECOND);

  return {
    status: 'upcoming',
    days,
    hours,
    minutes,
    seconds,
    totalRemainingMs: diff,
  };
}

export function padTwoDigits(value: number): string {
  const safe = Math.max(0, Math.floor(value));
  return String(safe).padStart(2, '0');
}
