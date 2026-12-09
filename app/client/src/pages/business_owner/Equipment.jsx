import { useState } from 'react';
import { Link } from 'react-router';
import { Empty, PageHead, Thumb } from '../../components/Page.jsx';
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
      <PageHead title="Find machines" sub="Rent machines from workshops by the hour." />
      <form className="toolbar card" onSubmit={search}>
        <select name="type_id">
          <option value="">Any machine type</option>
          {types?.map((t) => <option key={t.type_id} value={t.type_id}>{t.type_name}</option>)}
        </select>
        <select name="capability_id">
          <option value="">Any job</option>
          {caps?.map((c) => <option key={c.capability_id} value={c.capability_id}>{c.operation} · {c.material}</option>)}
        </select>
        <input name="city" placeholder="City" />
        <input name="max_price" type="number" min="0" placeholder="Max EGP / hour" />
        <button>Search</button>
      </form>
      {error && <p className="error">{error}</p>}
      <div className="grid">
        {list?.map((e) => (
          <Link key={e.eid} to={`/equipment/${e.eid}`} className="tile">
            <Thumb name={e.type_name} />
            <div className="body">
              <h3>{e.model}</h3>
              <small>{e.type_name} · {e.condition} condition</small>
              <p className="muted">{e.wname}, {e.city} · {e.workshop_owner_name}</p>
              <small>{e.capabilities}</small>
              <p><span className="price">{money(e.renting_price_per_hour)}</span> <small>/ hour · {stars(e.avg_rating)}</small></p>
            </div>
          </Link>
        ))}
      </div>
      {list && !list.length && <Empty>No machines match your search.</Empty>}
    </section>
  );
}
