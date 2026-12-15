const nassau = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Nassau', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', hourCycle: 'h23',
});

function clock(timestamp) {
  const parts = Object.fromEntries(nassau.formatToParts(timestamp).map(({type, value}) => [type, value]));
  return { day: Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day)), hour: Number(parts.hour) };
}

export const EVENTS_SEARCH_TITLE = 'Nassau Events Tonight & This Weekend | NassauNights';

// Same Nassau calendar day, plus the early hours (before 6 AM) following that evening.
export function isNassauTonight(start, now) {
  if (!Number.isFinite(start) || start < now) return false;
  const a = clock(now);
  const b = clock(start);
  return b.day === a.day || (a.hour >= 6 && b.day === a.day + 86_400_000 && b.hour < 6);
}
