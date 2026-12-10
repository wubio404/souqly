import { useMemo, useState } from 'react';
import { MachineCard } from '../../components/Cards.jsx';
import { FilterRail, FilterSection, ResultsBar } from '../../components/FilterRail.jsx';
import { AlertIcon, GearIcon } from '../../components/Icons.jsx';
import { Empty, PageHead } from '../../components/Page.jsx';
import useTitle from '../../useTitle.js';
import { useLoad } from '../../util.js';

export default function Equipment() {
  useTitle('Find machines');
  const [types] = useLoad('/catalog/equipment-types');
  const [caps] = useLoad('/catalog/capabilities');

  const [typeId, setTypeId] = useState('');
  const [capId, setCapId] = useState('');
  const [city, setCity] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [path, setPath] = useState('/catalog/equipment');
  const [sort, setSort] = useState('price-asc');
  const [list, , error] = useLoad(path);

  const apply = (e) => {
    e?.preventDefault();
    const p = new URLSearchParams();
    if (typeId) p.set('type_id', typeId);
    if (capId) p.set('capability_id', capId);
    if (city.trim()) p.set('city', city.trim());
    if (maxPrice !== '') p.set('max_price', maxPrice);
    setPath(p.toString() ? `/catalog/equipment?${p}` : '/catalog/equipment');
  };

  const reset = () => {
    setTypeId('');
    setCapId('');
    setCity('');
    setMaxPrice('');
    setPath('/catalog/equipment');
  };

  const sorted = useMemo(() => {
    if (!list) return null;
    const copy = [...list];
    if (sort === 'price-asc') copy.sort((a, b) => a.renting_price_per_hour - b.renting_price_per_hour);
    if (sort === 'price-desc') copy.sort((a, b) => b.renting_price_per_hour - a.renting_price_per_hour);
    if (sort === 'rating') copy.sort((a, b) => (Number(b.avg_rating) || 0) - (Number(a.avg_rating) || 0));
    if (sort === 'model') copy.sort((a, b) => a.model.localeCompare(b.model));
    return copy;
  }, [list, sort]);

  const hasFilters = Boolean(typeId || capId || city || maxPrice);

  return (
    <section>
      <PageHead title="Find machines" sub="Rent workshop machines by the hour for your production runs." />

      <div className="shop-layout">
        <FilterRail hasActive={hasFilters} onReset={reset}>
          <form onSubmit={apply} style={{ display: 'grid', gap: '0.85rem' }}>
            <FilterSection title="Machine type">
              <select aria-label="Machine type" value={typeId} onChange={(e) => setTypeId(e.target.value)}>
                <option value="">Any machine type</option>
                {types?.map((t) => (
                  <option key={t.type_id} value={t.type_id}>{t.type_name}</option>
                ))}
              </select>
            </FilterSection>

            <FilterSection title="Job capability">
              <select aria-label="Job capability" value={capId} onChange={(e) => setCapId(e.target.value)}>
                <option value="">Any job</option>
                {caps?.map((c) => (
                  <option key={c.capability_id} value={c.capability_id}>
                    {c.operation} · {c.material}
                  </option>
                ))}
              </select>
            </FilterSection>

            <FilterSection title="City">
              <input
                placeholder="e.g. Cairo"
                aria-label="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </FilterSection>

            <FilterSection title="Max EGP / hour">
              <input
                type="number"
                min="0"
                placeholder="No limit"
                aria-label="Maximum price per hour"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </FilterSection>

            <button type="submit" style={{ width: '100%' }}>
              Apply filters
            </button>
          </form>
        </FilterRail>

        <div>
          {error && (
            <div className="alert-error" role="alert" style={{ marginBottom: '1rem' }}>
              <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>{error}</span>
            </div>
          )}

          {!list && !error && (
            <div style={{ display: 'grid', gap: '1rem' }}>
              <div className="skeleton" style={{ height: 150 }} />
              <div className="skeleton" style={{ height: 150 }} />
              <div className="skeleton" style={{ height: 150 }} />
            </div>
          )}

          {sorted && (
            <>
              <ResultsBar
                count={sorted.length}
                noun="machines"
                sort={sort}
                onSortChange={setSort}
                sortOptions={[
                  ['price-asc', 'Price: Low to High'],
                  ['price-desc', 'Price: High to Low'],
                  ['rating', 'Highest Rated'],
                  ['model', 'Model: A to Z'],
                ]}
              />

              {sorted.length > 0 ? (
                <div className="machine-list">
                  {sorted.map((m) => <MachineCard key={m.eid} machine={m} variant="row" />)}
                </div>
              ) : (
                <Empty
                  icon={<GearIcon size={22} />}
                  title="No machines match your search."
                  action={
                    hasFilters && (
                      <button type="button" className="secondary" onClick={reset}>
                        Clear filters
                      </button>
                    )
                  }
                >
                  Try broadening the city, capability or hourly price filter.
                </Empty>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
