import { useState } from 'react';
import { Link } from 'react-router';
import { money, stars, useLoad } from '../../util.js';

export default function Equipment() {
  const [types] = useLoad('/catalog/equipment-types');
  const [caps] = useLoad('/catalog/capabilities');
  const [path, setPath] = useState('/catalog/equipment');
  const [list, , error] = useLoad(path);

  const search = (e) => {
    e.preventDefault();
    setPath(`/catalog/equipment?${new URLSearchParams(new FormData(e.currentTarget))}`);
  };

  return (
    <section>
      <h1>Find machines</h1>
      <form className="toolbar" onSubmit={search}>
        <select name="type_id">
          <option value="">Any machine type</option>
          {types?.map((t) => <option key={t.type_id} value={t.type_id}>{t.type_name}</option>)}
        </select>
        <select name="capability_id">
          <option value="">Any capability</option>
          {caps?.map((c) => <option key={c.capability_id} value={c.capability_id}>{c.operation} · {c.material}</option>)}
        </select>
        <input name="city" placeholder="City" />
        <input name="max_price" type="number" min="0" placeholder="Max EGP / hour" />
        <button>Search</button>
      </form>
      {error && <p className="error">{error}</p>}
      <table>
        <thead><tr><th>Machine</th><th>Workshop</th><th>Can do</th><th>Rate</th><th>Rating</th><th /></tr></thead>
        <tbody>
          {list?.map((e) => (
            <tr key={e.eid}>
              <td><strong>{e.model}</strong><br /><small className="muted">{e.type_name} · {e.condition}</small></td>
              <td>{e.wname}, {e.city}<br /><small className="muted">{e.workshop_owner_name}</small></td>
              <td><small>{e.capabilities}</small></td>
              <td>{money(e.renting_price_per_hour)} / h<br /><small className="muted">min {e.minimum_time_slot} min</small></td>
              <td>{stars(e.avg_rating)}</td>
              <td className="actions"><Link to={`/equipment/${e.eid}`}>Book</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
      {list && !list.length && <p className="muted">No machines match.</p>}
    </section>
  );
}
