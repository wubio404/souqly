import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { api } from '../../api.js';
import { Field, Form } from '../../components/Form.jsx';
import { Empty, PageHead } from '../../components/Page.jsx';
import { hm, methods, money, stars, useLoad, when } from '../../util.js';

export default function BookEquipment() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [e, , error] = useLoad(`/catalog/equipment/${id}`);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');

  if (error) return <p className="error">{error}</p>;
  if (!e) return null;

  const slots = e.slots;
  const ends = [];
  if (from !== '') {
    for (let j = Number(from); j < slots.length; j++) {
      if (j > Number(from) && slots[j].start_time !== slots[j - 1].end_time) break;
      ends.push(j);
    }
  }
  const hours = from !== '' && to !== '' ? (new Date(slots[to].end_time) - new Date(slots[from].start_time)) / 36e5 : 0;

  const book = async (v) => {
    if (from === '' || to === '') throw new Error('Choose a start and an end time');
    await api.post('/bo/bookings', { eid: e.eid, start_time: slots[from].start_time, end_time: slots[to].end_time, method: v.method });
    navigate('/bo/bookings');
  };

  return (
    <section>
      <Link to="/equipment" className="back">← Find machines</Link>
      <PageHead title={e.model} sub={`${e.type_name} · ${e.condition} condition · ${stars(e.avg_rating)}`} />
      <div className="split">
        <div className="card">
          <h3>About this machine</h3>
          {e.description && <p>{e.description}</p>}
          <p><span className="price">{money(e.renting_price_per_hour)}</span> per hour · booked in blocks of {e.minimum_time_slot} minutes</p>
          {e.capabilities.length > 0 && (
            <>
              <h3 style={{ marginTop: '1rem' }}>Jobs it can do</h3>
              {e.capabilities.map((c) => <p key={c.operation + c.material}>{c.operation} · {c.material} <small className="muted">({c.units_per_hour} per hour)</small></p>)}
            </>
          )}
          <h3 style={{ marginTop: '1rem' }}>Workshop</h3>
          <p><strong>{e.wname}</strong> · run by {e.workshop_owner_name}</p>
          <p className="muted">{e.street}, {e.city}, {e.governorate}</p>
          <p className="muted">{e.working_days}, {hm(e.open_time)}–{hm(e.close_time)}</p>
        </div>

        <div className="card">
          <h3>Book this machine</h3>
          {!slots.length && <Empty>No free time published yet.</Empty>}
          {slots.length > 0 && (
            <Form submitLabel="Book and pay" onSubmit={book}>
              <Field
                label="From"
                value={from}
                onChange={(ev) => { setFrom(ev.target.value); setTo(ev.target.value); }}
                options={[['', 'Choose start'], ...slots.map((s, i) => [String(i), when(s.start_time)])]}
              />
              <Field
                label="Until"
                value={to}
                onChange={(ev) => setTo(ev.target.value)}
                options={[['', 'Choose end'], ...ends.map((j) => [String(j), when(slots[j].end_time)])]}
              />
              <Field label="Pay with" name="method" options={methods} />
              {hours > 0 && <p>{hours} hours · <span className="price">{money(hours * e.renting_price_per_hour)}</span></p>}
            </Form>
          )}
        </div>
      </div>
    </section>
  );
}
