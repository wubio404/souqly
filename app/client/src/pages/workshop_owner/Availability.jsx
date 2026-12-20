import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { api } from '../../api.js';
import ConfirmDialog from '../../components/ConfirmDialog.jsx';
import { Field, Form } from '../../components/Form.jsx';
import { AlertIcon, CheckIcon, ClockIcon, CloseIcon, EditIcon } from '../../components/Icons.jsx';
import { Empty, Modal, PageHead } from '../../components/Page.jsx';
import useRefreshOnFocus from '../../hooks/useRefreshOnFocus.js';
import { toast } from '../../toast.js';
import useTitle from '../../useTitle.js';
import { act, day, hm, iso, local, useLoad } from '../../util.js';

const timeShort = (d) =>
  new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export default function Availability() {
  useTitle('Availability');
  const [searchParams] = useSearchParams();
  const [list] = useLoad('/wo/equipment');
  const [eid, setEid] = useState(() => searchParams.get('eid') || '');
  const [slots, load, error] = useLoad(eid && `/wo/equipment/${eid}/slots`);
  useRefreshOnFocus(load);
  const [msg, setMsg] = useState('');
  const [editingSlot, setEditingSlot] = useState(null);
  const [confirmRemove, setConfirmRemove] = useState(null);

  const saveSlot = async (v) => {
    await api.put(`/wo/slots/${editingSlot.slot_id}`, {
      start_time: iso(v.start_time),
      end_time: iso(v.end_time),
    });
    toast.success('Time slot updated');
    setEditingSlot(null);
    load();
  };

  const selectedMachine = useMemo(
    () => list?.find((e) => String(e.eid) === String(eid)) || null,
    [list, eid],
  );

  const publish = async (v) => {
    const r = await api.post(`/wo/equipment/${eid}/slots`, {
      from_date: v.from_date,
      to_date: v.to_date,
      start_time: v.start_time.slice(0, 5),
      end_time: v.end_time.slice(0, 5),
    });
    const skippedNote = r.skipped_non_working_days > 0
      ? ` (${r.skipped_non_working_days} off-day${r.skipped_non_working_days === 1 ? '' : 's'} skipped)`
      : '';
    const text = `${r.created} time slot${r.created === 1 ? '' : 's'} published${skippedNote}.`;
    setMsg(text);
    toast.success(text);
    load();
  };

  const grouped = useMemo(() => {
    if (!slots?.length) return [];
    const map = new Map();
    for (const s of slots) {
      const dt = new Date(s.start_time);
      const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
      if (!map.has(key)) map.set(key, { key, label: day(s.start_time), items: [] });
      map.get(key).items.push(s);
    }
    return [...map.values()].sort((a, b) => a.key.localeCompare(b.key));
  }, [slots]);

  return (
    <section>
      <PageHead title="Availability" />

      <div className="toolbar">
        <select value={eid} onChange={(e) => { setEid(e.target.value); setMsg(''); }} aria-label="Choose a machine">
          <option value="">Choose a machine</option>
          {list?.filter((e) => e.status === 'listed').map((e) => (
            <option key={e.eid} value={e.eid}>{e.model} · {e.wname}</option>
          ))}
        </select>
      </div>

      {!eid && (
        <Empty icon={<ClockIcon size={22} />} title="Select a machine" />
      )}

      {eid && (
        <div className="split">
          <div>
            {error && (
              <div className="alert-error" role="alert" style={{ marginBottom: '1rem' }}>
                <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{error}</span>
              </div>
            )}

            {!slots && !error && (
              <div style={{ display: 'grid', gap: '0.75rem' }}>
                <div className="skeleton" style={{ height: 96 }} />
                <div className="skeleton" style={{ height: 96 }} />
              </div>
            )}

            {grouped.length > 0 && (
              <div>
                <div className="toolbar" style={{ marginBottom: '0.85rem' }}>
                  <span className="badge available">Available</span>
                  <span className="badge booked">Booked</span>
                </div>
                {grouped.map((g) => (
                  <div key={g.key} className="avail-day-group">
                    <div className="avail-day-head">
                      <span>{g.label}</span>
                      <span className="muted caption mono">
                        {g.items.filter((s) => s.status === 'available').length} free · {g.items.length} total
                      </span>
                    </div>
                    <div className="avail-pills">
                      {g.items.map((s) => {
                        const booked = s.status !== 'available';
                        return (
                          <span key={s.slot_id} className={`avail-slot-pill ${booked ? 'booked' : ''}`}>
                            <span>
                              {timeShort(s.start_time)}–{timeShort(s.end_time)}
                              {s.booked_by ? ` · ${s.booked_by}` : ''}
                            </span>
                            {!booked && (
                              <>
                                <button
                                  type="button"
                                  className="avail-slot-action"
                                  aria-label={`Edit slot ${timeShort(s.start_time)} to ${timeShort(s.end_time)}`}
                                  onClick={() => setEditingSlot(s)}
                                >
                                  <EditIcon size={12} />
                                </button>
                                <button
                                  type="button"
                                  className="avail-slot-remove"
                                  aria-label={`Remove slot ${timeShort(s.start_time)} to ${timeShort(s.end_time)}`}
                                  onClick={() => setConfirmRemove(s)}
                                >
                                  <CloseIcon size={12} />
                                </button>
                              </>
                            )}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {slots && !slots.length && (
              <Empty icon={<ClockIcon size={22} />} title="No upcoming time published" />
            )}
          </div>

          <div className="card">
            <h3>Publish free time</h3>
            {selectedMachine && (
              <p className="muted caption" style={{ margin: '0.45rem 0 0' }}>
                {selectedMachine.wname}: <strong className="mono">{hm(selectedMachine.open_time)}–{hm(selectedMachine.close_time)}</strong> ({selectedMachine.working_days}) · Min slot <strong className="mono">{selectedMachine.minimum_time_slot} min</strong>
              </p>
            )}
            {msg && (
              <div className="alert-success" role="status" style={{ marginTop: '0.75rem' }}>
                <CheckIcon size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>{msg}</span>
              </div>
            )}
            <div style={{ marginTop: '0.85rem' }}>
              <Form key={eid} submitLabel="Publish" onSubmit={publish}>
                <div className="row">
                  <Field label="From date" name="from_date" type="date" required />
                  <Field label="To date" name="to_date" type="date" required />
                </div>
                <div className="row">
                  <Field label="Daily from" name="start_time" type="time" required defaultValue={hm(selectedMachine?.open_time) || '09:00'} />
                  <Field label="Daily until" name="end_time" type="time" required defaultValue={hm(selectedMachine?.close_time) || '17:00'} />
                </div>
              </Form>
            </div>
          </div>
        </div>
      )}

      {editingSlot && (
        <Modal title="Edit free slot" onClose={() => setEditingSlot(null)}>
          <Form submitLabel="Save changes" onSubmit={saveSlot}>
            <div className="row">
              <Field
                label="Start time"
                name="start_time"
                type="datetime-local"
                required
                defaultValue={local(editingSlot.start_time)}
              />
              <Field
                label="End time"
                name="end_time"
                type="datetime-local"
                required
                defaultValue={local(editingSlot.end_time)}
              />
            </div>
          </Form>
        </Modal>
      )}

      {confirmRemove && (
        <ConfirmDialog
          title="Remove time slot"
          message={`Remove the free slot on ${day(confirmRemove.start_time)} (${timeShort(confirmRemove.start_time)}–${timeShort(confirmRemove.end_time)})?`}
          confirmLabel="Remove slot"
          onConfirm={() => act(() => api.del(`/wo/slots/${confirmRemove.slot_id}`), load, 'Slot removed')}
          onClose={() => setConfirmRemove(null)}
        />
      )}
    </section>
  );
}
