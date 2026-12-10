import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { BrandCard, CardSkeleton } from '../../components/Cards.jsx';
import { Chips, ResultsBar } from '../../components/FilterRail.jsx';
import { AlertIcon, SearchIcon } from '../../components/Icons.jsx';
import { Empty } from '../../components/Page.jsx';
import useTitle from '../../useTitle.js';
import { useLoad } from '../../util.js';

export default function Brands() {
  useTitle('Shop');
  const [params, setParams] = useSearchParams();
  const initialQ = params.get('q') || '';
  const initialType = params.get('type') || '';

  const [q, setQ] = useState(initialQ);
  const [type, setType] = useState(initialType);
  const [sort, setSort] = useState('featured');

  useEffect(() => {
    setQ(params.get('q') || '');
    setType(params.get('type') || '');
  }, [params]);

  const query = new URLSearchParams();
  if (params.get('q')) query.set('q', params.get('q'));
  if (params.get('type')) query.set('type', params.get('type'));
  const path = query.toString() ? `/catalog/brands?${query}` : '/catalog/brands';

  const [types] = useLoad('/catalog/product-types');
  const [brands, , error] = useLoad(path);

  const applyParams = (nextQ, nextType) => {
    const p = new URLSearchParams();
    if (nextQ.trim()) p.set('q', nextQ.trim());
    if (nextType) p.set('type', nextType);
    setParams(p);
  };

  const search = (e) => {
    e.preventDefault();
    applyParams(q, type);
  };

  const selectType = (nextType) => {
    setType(nextType);
    applyParams(q, nextType);
  };

  const clear = () => {
    setQ('');
    setType('');
    setParams({});
  };

  const sorted = brands
    ? [...brands].sort((a, b) => {
        if (sort === 'rating') return (Number(b.avg_rating) || 0) - (Number(a.avg_rating) || 0);
        if (sort === 'products') return (b.available_products || 0) - (a.available_products || 0);
        if (sort === 'name') return a.brand_name.localeCompare(b.brand_name);
        return 0;
      })
    : null;

  return (
    <section>
      <div className="shop-head-band">
        <div className="shop-head-top">
          <div>
            <h1 tabIndex={-1}>Shop local brands</h1>
            <p className="muted" style={{ marginBottom: 0 }}>
              Handmade and small-batch products from Egyptian makers.
            </p>
          </div>
          <form className="shop-search-inline" onSubmit={search}>
            <SearchIcon size={16} className="shop-search-ico" />
            <input
              type="search"
              placeholder="Search brands..."
              aria-label="Search brands"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </form>
        </div>

        {types && types.length > 0 && (
          <Chips items={types} active={type} onSelect={selectType} allLabel="All categories" />
        )}
      </div>

      {error && (
        <div className="alert-error" role="alert" style={{ marginBottom: '1.25rem' }}>
          <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </div>
      )}

      {!brands && !error && <CardSkeleton count={8} ratio="4/3" />}

      {sorted && (
        <>
          <ResultsBar
            count={sorted.length}
            noun="brands"
            sort={sort}
            onSortChange={setSort}
            sortOptions={[
              ['featured', 'Featured'],
              ['rating', 'Highest rated'],
              ['products', 'Most products'],
              ['name', 'Name: A to Z'],
            ]}
          />
          {sorted.length > 0 ? (
            <div className="market-grid">
              {sorted.map((b) => <BrandCard key={b.store_id} brand={b} />)}
            </div>
          ) : (
            <Empty
              title="No brands match your filters."
              action={
                (params.get('q') || params.get('type')) && (
                  <button type="button" className="secondary" onClick={clear}>
                    Clear filters
                  </button>
                )
              }
            >
              Try removing a category filter or searching with a broader term.
            </Empty>
          )}
        </>
      )}
    </section>
  );
}
