import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { api } from '../../api.js';
import EntityImage from '../../components/EntityImage.jsx';
import { AlertIcon, ArrowLeftIcon, ClockIcon, MapPinIcon } from '../../components/Icons.jsx';
import { Empty } from '../../components/Page.jsx';
import PaymentMethodRadio from '../../components/PaymentMethodRadio.jsx';
import PaymentModal from '../../components/PaymentModal.jsx';
import PriceTag from '../../components/PriceTag.jsx';
import Stars from '../../components/Stars.jsx';
import useRefreshOnFocus from '../../hooks/useRefreshOnFocus.js';
import { toast } from '../../toast.js';
import useTitle from '../../useTitle.js';
import { day, hm, methods, useLoad } from '../../util.js';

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

export default function BookEquipment() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [e, load, error] = useLoad(`/catalog/equipment/${id}`);
  useRefreshOnFocus(load);
  const [selectedDay, setSelectedDay] = useState('');
  const [fromIdx, setFromIdx] = useState(null);
  const [toIdx, setToIdx] = useState(null);
  const [method, setMethod] = useState(methods[0][0]);
  const [paying, setPaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');

  useTitle(e?.model || 'Book machine');

  const slots = e?.slots || [];

  const days = useMemo(() => {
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

  // Contiguous run allowed from fromIdx
  const contiguousMax = useMemo(() => {
    if (fromIdx == null) return -1;
    let end = fromIdx;
    for (let j = fromIdx + 1; j < slots.length; j++) {
      if (slots[j].start_time !== slots[j - 1].end_time) break;
      end = j;
    }
    return end;
  }, [fromIdx, slots]);

  const clickSlot = (idx) => {
    setFormError('');
    if (fromIdx == null) {
      setFromIdx(idx);
      setToIdx(idx);
      return;
    }
    if (idx === fromIdx && toIdx === fromIdx) {
      setFromIdx(null);
      setToIdx(null);
      return;
    }
    if (idx >= fromIdx && idx <= contiguousMax) {
      setToIdx(idx);
    } else {
      setFromIdx(idx);
      setToIdx(idx);
    }
  };

  const hours = fromIdx != null && toIdx != null
    ? (new Date(slots[toIdx].end_time) - new Date(slots[fromIdx].start_time)) / 36e5
    : 0;

  const submitBooking = async () => {
    setFormError('');
    setBusy(true);
    try {
      await api.post('/bo/bookings', {
        eid: e.eid,
        start_time: slots[fromIdx].start_time,
        end_time: slots[toIdx].end_time,
        method,
      });
      toast.success('Machine booked');
      navigate('/bo/bookings');
    } catch (err) {
      setFormError(err.message);
      throw err;
    } finally {
      setBusy(false);
    }
  };

  const book = async (ev) => {
    ev.preventDefault();
    setFormError('');
    if (fromIdx == null || toIdx == null) {
      setFormError('Choose a start and an end slot.');
      return;
    }
    if (method !== 'cash') {
      setPaying(true);
      return;
    }
    try {
      await submitBooking();
    } catch {
      // handled in submitBooking
    }
  };

  if (error) {
    return (
      <div className="alert-error" role="alert">
        <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
        <span>{error}</span>
      </div>
    );
  }

  if (!e) return <div className="skeleton" style={{ height: 320 }} />;

  return (
    <section>
      <Link to="/equipment" className="back">
        <ArrowLeftIcon size={15} /> Find machines
      </Link>

      <div className="booking-layout">
        <div className="booking-main">
          <EntityImage
            src={e.image_url}
            alt={e.model}
            fallbackName={e.type_name || e.model}
            variant="card"
            aspectClass="aspect-[4/3]"
            fit="cover"
            badge={e.type_name}
          />

          <div className="card" style={{ margin: 0 }}>
            <h1 tabIndex={-1} style={{ overflowWrap: 'break-word', minWidth: 0 }}>{e.model}</h1>
            {(e.type_name || e.condition) && (
              <div className="machine-pills-row">
                {e.type_name && <span className="pill-neutral">{e.type_name}</span>}
                {e.condition && <span className="pill-neutral">{e.condition} condition</span>}
              </div>
            )}
            <div style={{ marginTop: '0.65rem' }}>
              <Stars rating={e.avg_rating} count={e.reviews?.length} />
            </div>
            {e.description && <p style={{ marginTop: '0.85rem', marginBottom: 0 }}>{e.description}</p>}
          </div>

          {e.capabilities?.length > 0 && (
            <div className="card" style={{ margin: 0 }}>
              <h2 style={{ margin: '0 0 0.85rem', fontSize: '1.2rem' }}>Jobs it can do</h2>
              <div className="table-wrap" style={{ marginBottom: 0 }}>
                <table>
                  <thead>
                    <tr>
                      <th>Operation</th>
                      <th>Material</th>
                      <th>Units / hour</th>
                    </tr>
                  </thead>
                  <tbody>
                    {e.capabilities.map((c) => (
                      <tr key={c.operation + c.material}>
                        <td><strong>{c.operation}</strong></td>
                        <td>{c.material}</td>
                        <td className="mono">{c.units_per_hour}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="card" style={{ margin: 0 }}>
            <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.2rem' }}>Workshop</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.9rem' }}>
              <EntityImage
                src={e.workshop_image_url}
                alt={e.wname}
                fallbackName={e.wname}
                variant="logo"
                aspectClass="aspect-square"
                className="workshop-card-logo"
              />
              <div className="min-w-0">
                <p style={{ margin: '0 0 0.25rem' }}>
                  <strong>{e.wname}</strong> · run by {e.workshop_owner_name}
                </p>
                <p className="machine-loc muted" style={{ margin: '0.2rem 0' }}>
                  <MapPinIcon size={15} /> {e.street}, {e.city}, {e.governorate}
                </p>
                <p className="machine-loc muted" style={{ margin: '0.2rem 0' }}>
                  <ClockIcon size={15} /> {e.working_days}, {hm(e.open_time)}–{hm(e.close_time)}
                </p>
              </div>
            </div>
          </div>

          <div className="card" style={{ margin: 0 }}>
            <h2 style={{ margin: '0 0 0.85rem', fontSize: '1.2rem' }}>
              Machine reviews ({e.reviews?.length || 0})
            </h2>
            {e.reviews?.length > 0 ? (
              <div style={{ display: 'grid', gap: '0.75rem' }}>
                {e.reviews.map((r) => (
                  <div key={r.review_id} className="review-panel">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <strong>{r.reviewer_name}</strong>
                      <span className="muted caption mono">{day(r.created_at)}</span>
                    </div>
                    <div style={{ marginTop: '0.25rem' }}>
                      <Stars rating={r.rating} />
                    </div>
                    <p className="caption" style={{ margin: '0.35rem 0 0' }}>
                      {r.comment || 'No written comment.'}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="muted caption" style={{ margin: 0 }}>No reviews yet.</p>
            )}
          </div>
        </div>

        <div className="booking-card">
          <div>
            <PriceTag value={e.renting_price_per_hour} unit="/ hour" size="lg" />
            <div className="muted caption" style={{ marginTop: '0.2rem' }}>
              Booked in {e.minimum_time_slot}-minute blocks
            </div>
          </div>

          {!slots.length ? (
            <Empty icon={<ClockIcon size={20} />} title="No published slots" />
          ) : (
            <form onSubmit={book} style={{ display: 'grid', gap: '1rem' }}>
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
                  <span className="field-label">Select contiguous slots</span>
                  {fromIdx != null && (
                    <button
                      type="button"
                      className="link caption"
                      onClick={() => { setFromIdx(null); setToIdx(null); }}
                    >
                      Reset
                    </button>
                  )}
                </div>
                <div className="slot-grid">
                  {activeDaySlots.map((s) => {
                    const selected = fromIdx != null && s.index >= fromIdx && s.index <= toIdx;
                    const disabled = fromIdx != null && s.index > contiguousMax;
                    return (
                      <button
                        key={s.start_time}
                        type="button"
                        disabled={disabled}
                        aria-pressed={selected}
                        className={`slot-pill ${selected ? 'selected' : ''}`}
                        onClick={() => clickSlot(s.index)}
                      >
                        {timeRange(s.start_time, s.end_time)}
                      </button>
                    );
                  })}
                </div>
              </div>

              {hours > 0 && (
                <div className="cost-box">
                  <span className="mono caption">{hours} {hours === 1 ? 'hour' : 'hours'}</span>
                  <PriceTag value={hours * e.renting_price_per_hour} size="md" />
                </div>
              )}

              <div className="field">
                <span className="field-label">Pay with</span>
                <PaymentMethodRadio value={method} onChange={setMethod} name="booking_payment_method" />
              </div>

              {formError && (
                <div className="alert-error" role="alert">
                  <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                  <span>{formError}</span>
                </div>
              )}

              <button type="submit" className="full-width" disabled={busy || hours <= 0}>
                {busy ? 'Booking…' : method === 'cash' ? 'Book machine' : 'Continue to payment'}
              </button>
            </form>
          )}
        </div>
      </div>

      {paying && (
        <PaymentModal
          method={method}
          amount={hours * e.renting_price_per_hour}
          summary={`${e.model} · ${hours} ${hours === 1 ? 'hour' : 'hours'}`}
          onConfirm={submitBooking}
          onClose={() => setPaying(false)}
        />
      )}
    </section>
  );
}
