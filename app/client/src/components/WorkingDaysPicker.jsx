import { useId } from 'react';

export const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const DAY_ALIASES = {
  sun: 'Sun',
  sunday: 'Sun',
  mon: 'Mon',
  monday: 'Mon',
  tue: 'Tue',
  tues: 'Tue',
  tuesday: 'Tue',
  wed: 'Wed',
  wednesday: 'Wed',
  thu: 'Thu',
  thur: 'Thu',
  thurs: 'Thu',
  thursday: 'Thu',
  fri: 'Fri',
  friday: 'Fri',
  sat: 'Sat',
  saturday: 'Sat',
};

function normalizeDayToken(token) {
  const clean = String(token || '').trim().toLowerCase().replace(/\.$/, '');
  if (!clean) return null;
  if (DAY_ALIASES[clean]) return DAY_ALIASES[clean];
  const prefix = clean.slice(0, 3);
  return DAY_ALIASES[prefix] || null;
}

/**
 * Parse legacy/range/comma strings like "Sun-Thu", "Sat-Wed", or "Sat, Sun, Mon"
 * into an ordered array of canonical 3-letter day codes.
 */
export function parseWorkingDays(value) {
  if (Array.isArray(value)) {
    const set = new Set(value.map(normalizeDayToken).filter(Boolean));
    return DAYS.filter((d) => set.has(d));
  }
  const raw = String(value || '').trim();
  if (!raw) return [];

  const selected = new Set();
  const segments = raw.split(',').map((s) => s.trim()).filter(Boolean);

  for (const seg of segments) {
    const rangeParts = seg.split(/\s*[-–—]\s*/);
    if (rangeParts.length === 2) {
      const start = normalizeDayToken(rangeParts[0]);
      const end = normalizeDayToken(rangeParts[1]);
      if (start && end) {
        let i = DAYS.indexOf(start);
        const endIdx = DAYS.indexOf(end);
        for (let steps = 0; steps < 7; steps++) {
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

export function formatWorkingDays(selected) {
  const list = Array.isArray(selected) ? selected : parseWorkingDays(selected);
  const ordered = DAYS.filter((d) => list.includes(d));
  if (!ordered.length) return '';
  const indices = ordered.map((d) => DAYS.indexOf(d));
  const contiguous = indices.every((idx, i) => i === 0 || idx === indices[i - 1] + 1);
  if (contiguous && ordered.length >= 2) {
    return `${ordered[0]}-${ordered[ordered.length - 1]}`;
  }
  return ordered.join(', ');
}

export default function WorkingDaysPicker({
  value,
  onChange,
  label = 'Working days',
  name,
  error,
}) {
  const groupId = useId();
  const selected = parseWorkingDays(value);
  const formatted = formatWorkingDays(selected);

  const toggleDay = (day) => {
    const exists = selected.includes(day);
    const next = exists ? selected.filter((d) => d !== day) : [...selected, day];
    onChange?.(formatWorkingDays(next), next);
  };

  return (
    <div className="field">
      <span id={groupId} className="field-label">{label}</span>
      {name && <input type="hidden" name={name} value={formatted} />}
      <div className="days-pills" role="group" aria-labelledby={groupId}>
        {DAYS.map((day) => {
          const on = selected.includes(day);
          return (
            <button
              key={day}
              type="button"
              aria-pressed={on}
              className={`day-pill ${on ? 'on' : ''}`}
              onClick={() => toggleDay(day)}
            >
              {day}
            </button>
          );
        })}
      </div>
      {error && <span className="field-error" role="alert">{error}</span>}
    </div>
  );
}
