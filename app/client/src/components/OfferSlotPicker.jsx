import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router';
import { api } from '../api.js';
import { AlertIcon, ClockIcon } from './Icons.jsx';
import { money, when } from '../util.js';

function dayKey(isoStr) {
  const d = new Date(isoStr);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function dayParts(isoStr) {
  const d = new Date(isoStr);
  return {
    weekday: d.toLocaleDateString([], { weekday: 'short' }),
    date: d.toLocaleDateString([], { month: 'short', day: 'numeric' }),
  };
}

function timeRange(startIso, endIso) {
  const opts = { hour: '2-digit', minute: '2-digit', hour12: false };
  return `${new Date(startIso).toLocaleTimeString([], opts)}–${new Date(endIso).toLocaleTimeString([], opts)}`;
}

/**
 * Interactive contiguous free-slot selector for Make Offer and Edit Offer modals.
 */
export default function OfferSlotPicker({
  eid,
  desiredStart,
  desiredEnd,
  initialStart,
  initialEnd,
  hourlyPrice,
  onChange,
  onLoadingChange,
}) {
  const [slots, setSlots] = useState(null);
  const [error, setError] = useState('');
  const [selectedDay, setSelectedDay] = useState('');
  const [fromIdx, setFromIdx] = useState(null);
  const [toIdx, setToIdx] = useState(null);
  const [gapNote, setGapNote] = useState('');

  useEffect(() => {
    let alive = true;
    setError('');
    setGapNote('');
    setFromIdx(null);
    setToIdx(null);
    setSelectedDay('');
    onChange?.(null);

    if (!eid) {
      setSlots([]);
      onLoadingChange?.(false);
      return;
    }

    setSlots(null);
    onLoadingChange?.(true);

    const qs = new URLSearchParams({ only_available: 'true' });
    if (desiredStart) qs.set('from', new Date(desiredStart).toISOString());
    if (desiredEnd) qs.set('to', new Date(desiredEnd).toISOString());

    api.get(`/wo/equipment/${eid}/slots?${qs}`)
      .then((rows) => {
        if (!alive) return;
        const list = Array.isArray(rows) ? rows : [];
        setSlots(list);

        if (initialStart && initialEnd && list.length) {
          const targetStart = new Date(initialStart).getTime();
          const targetEnd = new Date(initialEnd).getTime();
          const sIdx = list.findIndex((s) => new Date(s.start_time).getTime() === targetStart);
          const eIdx = list.findIndex((s) => new Date(s.end_time).getTime() === targetEnd);
          if (sIdx !== -1 && eIdx !== -1 && eIdx >= sIdx) {
            let contiguous = true;
            for (let j = sIdx + 1; j <= eIdx; j++) {
              if (list[j].start_time !== list[j - 1].end_time) {
                contiguous = false;
                break;
              }
            }
            if (contiguous) {
              setFromIdx(sIdx);
              setToIdx(eIdx);
              setSelectedDay(dayKey(list[sIdx].start_time));
              const hours = (targetEnd - targetStart) / 36e5;
              onChange?.({
                start: list[sIdx].start_time,
                end: list[eIdx].end_time,
                hours,
              });
            }
          }
        }
      })
      .catch((err) => {
        if (!alive) return;
        setError(err.message || 'Could not load free slots');
        setSlots([]);
      })
      .finally(() => {
        if (alive) onLoadingChange?.(false);
      });

    return () => {
      alive = false;
    };
  }, [eid, desiredStart, desiredEnd, initialStart, initialEnd]);

  const days = useMemo(() => {
    if (!slots) return [];
    const map = new Map();
    slots.forEach((s, index) => {
      const k = dayKey(s.start_time);
      if (!map.has(k)) map.set(k, { key: k, ...dayParts(s.start_time), items: [] });
      map.get(k).items.push({ ...s, index });
    });
    return [...map.values()];
  }, [slots]);

  const activeDayKey = selectedDay && days.some((d) => d.key === selectedDay)
    ? selectedDay
    : days[0]?.key || '';

  const activeDaySlots = days.find((d) => d.key === activeDayKey)?.items || [];

  const contiguousMax = useMemo(() => {
    if (fromIdx == null || !slots) return -1;
    let end = fromIdx;
    for (let j = fromIdx + 1; j < slots.length; j++) {
      if (slots[j].start_time !== slots[j - 1].end_time) break;
      end = j;
    }
    return end;
  }, [fromIdx, slots]);

  const emitSelection = (sIdx, eIdx) => {
    if (sIdx == null || eIdx == null || !slots) {
      onChange?.(null);
      return;
    }
    const start = slots[sIdx].start_time;
    const end = slots[eIdx].end_time;
    const hours = (new Date(end) - new Date(start)) / 36e5;
    onChange?.({ start, end, hours });
  };

  const clickSlot = (idx) => {
    setGapNote('');
    if (fromIdx == null) {
      setFromIdx(idx);
      setToIdx(idx);
      emitSelection(idx, idx);
      return;
    }
    if (idx === fromIdx && toIdx === fromIdx) {
      setFromIdx(null);
      setToIdx(null);
      emitSelection(null, null);
      return;
    }
    if (idx >= fromIdx && idx <= contiguousMax) {
      setToIdx(idx);
      emitSelection(fromIdx, idx);
      return;
    }
    if (idx > contiguousMax) {
      setGapNote('Only adjacent slots without gaps can be combined — started a new range at this slot.');
    }
    setFromIdx(idx);
    setToIdx(idx);
    emitSelection(idx, idx);
  };

  const selectedHours = fromIdx != null && toIdx != null && slots
    ? (new Date(slots[toIdx].end_time) - new Date(slots[fromIdx].start_time)) / 36e5
    : 0;

  const rate = Number(hourlyPrice);
  const estTotal = selectedHours > 0 && Number.isFinite(rate) && rate > 0
    ? selectedHours * rate
    : null;

  return (
    <div className="offer-slot-picker">
      {desiredStart && desiredEnd && (
        <div className="offer-window-ref">
          <span className="muted caption">Requested window:</span>{' '}
          <span className="mono caption">{when(desiredStart)} – {when(desiredEnd)}</span>
        </div>
      )}

      {error && (
        <div className="alert-error" role="alert">
          <AlertIcon size={16} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </div>
      )}

      {slots === null && (
        <div className="skeleton" style={{ height: 112 }} />
      )}

      {slots !== null && slots.length === 0 && !error && (
        <div className="alert-info" role="status" style={{ display: 'grid', gap: '0.45rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <ClockIcon size={16} style={{ flexShrink: 0 }} />
            <span>No free slots published for this machine inside the requested window.</span>
          </div>
          {eid && (
            <Link to={`/wo/availability?eid=${eid}`} className="caption" style={{ fontWeight: 600 }}>
              Open availability slots for this machine →
            </Link>
          )}
        </div>
      )}

      {slots !== null && slots.length > 0 && (
        <>
          <div className="field">
            <span className="field-label">Select day</span>
            <div className="day-strip" role="tablist" aria-label="Available days">
              {days.map((d) => (
                <button
                  key={d.key}
                  type="button"
                  role="tab"
                  aria-selected={d.key === activeDayKey}
                  className={`day-btn ${d.key === activeDayKey ? 'active' : ''}`}
                  onClick={() => setSelectedDay(d.key)}
                >
                  <span style={{ fontSize: '0.72rem', opacity: 0.8 }}>{d.weekday}</span>
                  <strong>{d.date}</strong>
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="field-label">Select contiguous free slots *</span>
              {fromIdx != null && (
                <button
                  type="button"
                  className="link caption"
                  onClick={() => {
                    setFromIdx(null);
                    setToIdx(null);
                    setGapNote('');
                    emitSelection(null, null);
                  }}
                >
                  Clear
                </button>
              )}
            </div>
            <div className="slot-grid">
              {activeDaySlots.map((s) => {
                const selected = fromIdx != null && toIdx != null && s.index >= fromIdx && s.index <= toIdx;
                const unreachable = fromIdx != null && (s.index < fromIdx || s.index > contiguousMax);
                return (
                  <button
                    key={s.slot_id || s.index}
                    type="button"
                    className={`slot-btn ${selected ? 'selected' : ''} ${unreachable ? 'dimmed' : ''}`}
                    onClick={() => clickSlot(s.index)}
                  >
                    {timeRange(s.start_time, s.end_time)}
                  </button>
                );
              })}
            </div>
            {gapNote && <span className="field-hint">{gapNote}</span>}
          </div>

          {selectedHours > 0 && slots[fromIdx] && slots[toIdx] && (
            <div className="offer-slot-summary">
              <div>
                <div className="caption muted">Selected offer window</div>
                <strong className="mono caption">
                  {when(slots[fromIdx].start_time)} – {when(slots[toIdx].end_time)}
                </strong>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="num"><strong>{selectedHours.toFixed(2).replace(/\.00$/, '')} hrs</strong></div>
                {estTotal != null && (
                  <div className="num caption muted">Est. {money(estTotal)}</div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
