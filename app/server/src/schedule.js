const TIMEZONE = 'Africa/Cairo';
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_ALIASES = {
  sun: 'Sun', sunday: 'Sun',
  mon: 'Mon', monday: 'Mon',
  tue: 'Tue', tues: 'Tue', tuesday: 'Tue',
  wed: 'Wed', wednesday: 'Wed',
  thu: 'Thu', thur: 'Thu', thurs: 'Thu', thursday: 'Thu',
  fri: 'Fri', friday: 'Fri',
  sat: 'Sat', saturday: 'Sat',
};

const cairoFmt = new Intl.DateTimeFormat('en-US', {
  timeZone: TIMEZONE,
  weekday: 'short',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

function normalizeDayToken(token) {
  const clean = String(token || '').trim().toLowerCase().replace(/\.$/, '');
  if (!clean) return null;
  if (DAY_ALIASES[clean]) return DAY_ALIASES[clean];
  return DAY_ALIASES[clean.slice(0, 3)] || null;
}

export function parseWorkingDays(raw) {
  const selected = new Set();
  const segments = String(raw || '').split(',').map((s) => s.trim()).filter(Boolean);
  for (const seg of segments) {
    const range = seg.split(/\s*[-–—]\s*/);
    if (range.length === 2) {
      const start = normalizeDayToken(range[0]);
      const end = normalizeDayToken(range[1]);
      if (start && end) {
        let i = DAYS.indexOf(start);
        const endIdx = DAYS.indexOf(end);
        for (let k = 0; k < 7; k++) {
          selected.add(DAYS[i]);
          if (i === endIdx) break;
          i = (i + 1) % 7;
        }
        continue;
      }
    }
    for (const part of seg.split(/\s+/)) {
      const d = normalizeDayToken(part);
      if (d) selected.add(d);
    }
  }
  return DAYS.filter((d) => selected.has(d));
}

export function formatWorkingDays(raw) {
  const ordered = parseWorkingDays(raw);
  if (!ordered.length) return '';
  const indices = ordered.map((d) => DAYS.indexOf(d));
  const contiguous = indices.every((idx, i) => i === 0 || idx === indices[i - 1] + 1);
  if (contiguous && ordered.length >= 2) return `${ordered[0]}-${ordered[ordered.length - 1]}`;
  return ordered.join(', ');
}

export const toMinutes = (hhmm) => {
  const [h, m] = String(hhmm || '').slice(0, 5).split(':').map(Number);
  return h * 60 + m;
};

export const hhmm = (t) => String(t || '').slice(0, 5);

export function toCairoParts(dateInput) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  const parts = {};
  for (const p of cairoFmt.formatToParts(d)) {
    if (p.type !== 'literal') parts[p.type] = p.value;
  }
  const hour = Number(parts.hour) % 24;
  const minute = Number(parts.minute);
  return {
    dateKey: `${parts.year}-${parts.month}-${parts.day}`,
    weekday: parts.weekday,
    minutes: hour * 60 + minute,
  };
}

export function dateWeekday(isoDate) {
  // Noon UTC corresponds to afternoon in Africa/Cairo, avoiding any midnight date shift.
  return toCairoParts(new Date(`${isoDate}T12:00:00Z`)).weekday;
}

export function fitsWorkshopSchedule(start, end, workshop) {
  const allowedDays = new Set(parseWorkingDays(workshop.working_days));
  const openMins = toMinutes(workshop.open_time);
  const closeMins = toMinutes(workshop.close_time);
  const s = toCairoParts(start);
  const e = toCairoParts(end);

  if (s.dateKey !== e.dateKey) return false;
  if (!allowedDays.has(s.weekday)) return false;
  if (s.minutes < openMins || e.minutes > closeMins) return false;
  return true;
}

export { TIMEZONE };
