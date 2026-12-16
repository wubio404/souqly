import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router';
import { useAuth } from '../../auth.jsx';
import { CardSkeleton, ProductCard } from '../../components/Cards.jsx';
import EntityImage from '../../components/EntityImage.jsx';
import { FilterRail, FilterSection, ResultsBar } from '../../components/FilterRail.jsx';
import { AlertIcon, ArrowLeftIcon, CartIcon } from '../../components/Icons.jsx';
import { Empty, Modal } from '../../components/Page.jsx';
import PriceTag from '../../components/PriceTag.jsx';
import Stars from '../../components/Stars.jsx';
import useRefreshOnFocus from '../../hooks/useRefreshOnFocus.js';
import useTitle from '../../useTitle.js';
import { cart, day, useLoad } from '../../util.js';

export default function Brand() {
  const { id } = useParams();
  const { user } = useAuth();
  const [brand, load, error] = useLoad(`/catalog/brands/${id}`);
  useRefreshOnFocus(load);

  const [inStockOnly, setInStockOnly] = useState(false);
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [sort, setSort] = useState('featured');
  const [detail, setDetail] = useState(null);

  useTitle(brand?.brand_name || 'Brand');

  const productTypes = useMemo(() => {
    if (!brand?.products) return [];
    return [...new Set(brand.products.map((p) => p.type).filter(Boolean))].sort();
  }, [brand]);

  const filtered = useMemo(() => {
    if (!brand?.products) return [];
    let list = brand.products.filter((p) => {
      if (inStockOnly && Number(p.stock_qty) <= 0) return false;
      if (minPrice !== '' && Number(p.price) < Number(minPrice)) return false;
      if (maxPrice !== '' && Number(p.price) > Number(maxPrice)) return false;
      if (selectedTypes.length && !selectedTypes.includes(p.type)) return false;
      return true;
    });
    if (sort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price);
    if (sort === 'name') list = [...list].sort((a, b) => a.pname.localeCompare(b.pname));
    return list;
  }, [brand, inStockOnly, minPrice, maxPrice, selectedTypes, sort]);

  const hasFilters = inStockOnly || minPrice !== '' || maxPrice !== '' || selectedTypes.length > 0;
  const resetFilters = () => {
    setInStockOnly(false);
    setMinPrice('');
    setMaxPrice('');
    setSelectedTypes([]);
  };

  const toggleType = (t) => {
    setSelectedTypes((prev) => (prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]));
  };

  if (error) {
    return (
      <div className="alert-error" role="alert">
        <AlertIcon size={17} style={{ flexShrink: 0, marginTop: 2 }} />
        <span>{error}</span>
      </div>
    );
  }

  if (!brand) return <CardSkeleton count={6} ratio="1/1" />;

  const canBuy = user?.user_type === 'buyer';
  const isGuest = !user;

  return (
    <section>
      <Link to="/brands" className="back">
        <ArrowLeftIcon size={15} /> All brands
      </Link>

      <div className="storefront-header">
        <div className="storefront-header-main">
          <EntityImage
            src={brand.image_url}
            alt={brand.brand_name}
            fallbackName={brand.brand_name}
            variant="logo"
            aspectClass="aspect-square"
            fit="cover"
            className="storefront-header-logo"
          />
          <div className="min-w-0" style={{ flex: 1 }}>
            <h1 tabIndex={-1}>{brand.brand_name}</h1>
            {brand.description && <p className="muted">{brand.description}</p>}
            <div className="storefront-meta">
              <Stars rating={brand.avg_rating} count={brand.reviews?.length} />
              <span className="muted caption">by {brand.owner_name}</span>
              <span className="pill-neutral mono">{brand.products.length} products</span>
            </div>
          </div>
        </div>
        {canBuy && (
          <Link to="/cart" className="button secondary">
            <CartIcon size={16} /> View cart
          </Link>
        )}
      </div>

      <div className="shop-layout">
        <FilterRail hasActive={hasFilters} onReset={resetFilters}>
          <FilterSection title="Availability">
            <label className="check-row">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
              />
              <span>In stock only</span>
            </label>
          </FilterSection>

          <FilterSection title="Price (EGP)">
            <div className="row" style={{ gap: '0.5rem' }}>
              <input
                type="number"
                min="0"
                placeholder="Min"
                aria-label="Minimum price"
                value={minPrice}
                onChange={(e) => setMinPrice(e.target.value)}
              />
              <input
                type="number"
                min="0"
                placeholder="Max"
                aria-label="Maximum price"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
              />
            </div>
          </FilterSection>

          {productTypes.length > 0 && (
            <FilterSection title="Product type">
              {productTypes.map((t) => (
                <label key={t} className="check-row">
                  <input
                    type="checkbox"
                    checked={selectedTypes.includes(t)}
                    onChange={() => toggleType(t)}
                  />
                  <span>{t}</span>
                </label>
              ))}
            </FilterSection>
          )}
        </FilterRail>

        <div>
          <ResultsBar
            count={filtered.length}
            noun="products"
            sort={sort}
            onSortChange={setSort}
            sortOptions={[
              ['featured', 'Featured'],
              ['price-asc', 'Price: Low to High'],
              ['price-desc', 'Price: High to Low'],
              ['name', 'Name: A to Z'],
            ]}
          />

          {filtered.length > 0 ? (
            <div className="market-grid">
              {filtered.map((p) => (
                <ProductCard
                  key={p.pid}
                  product={p}
                  brandName={brand.brand_name}
                  canBuy={canBuy}
                  isGuest={isGuest}
                  onSelect={setDetail}
                  onAdd={(item, qty) => cart.add(item, brand.brand_name, qty)}
                />
              ))}
            </div>
          ) : (
            <Empty
              title={brand.products.length ? 'No products match your filters.' : 'No products listed yet.'}
              action={
                hasFilters && (
                  <button type="button" className="secondary" onClick={resetFilters}>
                    Clear filters
                  </button>
                )
              }
            />
          )}
        </div>
      </div>

      <div className="card" style={{ marginTop: '1.5rem' }}>
        <h2 style={{ margin: '0 0 0.85rem', fontSize: '1.2rem' }}>
          Customer reviews ({brand.reviews?.length || 0})
        </h2>
        {brand.reviews?.length > 0 ? (
          <div style={{ display: 'grid', gap: '0.75rem' }}>
            {brand.reviews.map((r) => (
              <div key={r.review_id} className="review-panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <strong>{r.reviewer_name}</strong>
                  <span className="muted caption mono">{day(r.created_at)}</span>
                </div>
                {r.ordered_items?.length > 0 && (
                  <div className="muted caption" style={{ marginTop: '0.15rem' }}>
                    Ordered: {r.ordered_items.join(', ')}
                  </div>
                )}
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

      {detail && (
        <Modal title={detail.pname} onClose={() => setDetail(null)}>
          <div style={{ display: 'grid', gap: '0.85rem' }}>
            <EntityImage
              src={detail.image_url}
              alt={detail.pname}
              fallbackName={detail.pname}
              variant="card"
              aspectClass="aspect-[4/3]"
              fit="cover"
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <PriceTag value={detail.price} size="lg" />
              <span className={`badge ${detail.stock_qty <= 0 ? 'removed' : detail.stock_qty <= 5 ? 'pending' : 'available'}`}>
                {detail.stock_qty <= 0 ? 'Out of stock' : detail.stock_qty <= 5 ? `Low stock: ${detail.stock_qty}` : `${detail.stock_qty} in stock`}
              </span>
            </div>
            {(detail.type || detail.weight) && (
              <p className="muted caption" style={{ margin: 0 }}>
                {[detail.type && `Category: ${detail.type}`, detail.weight && `Weight: ${detail.weight} kg`]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            )}
            <p style={{ margin: 0 }}>{detail.description || 'No description provided.'}</p>
            {(() => {
              const prodReviews = (brand.reviews || []).filter((r) => r.product_ids?.includes(detail.pid));
              return (
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.85rem', display: 'grid', gap: '0.6rem' }}>
                  <strong className="caption">Order reviews ({prodReviews.length})</strong>
                  {prodReviews.length > 0 ? (
                    prodReviews.map((r) => (
                      <div key={r.review_id} className="review-panel">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <strong>{r.reviewer_name}</strong>
                          <span className="muted caption mono">{day(r.created_at)}</span>
                        </div>
                        {r.ordered_items?.length > 0 && (
                          <div className="muted caption" style={{ marginTop: '0.15rem' }}>
                            Ordered: {r.ordered_items.join(', ')}
                          </div>
                        )}
                        <div style={{ marginTop: '0.2rem' }}>
                          <Stars rating={r.rating} />
                        </div>
                        <p className="caption" style={{ margin: '0.3rem 0 0' }}>
                          {r.comment || 'No written comment.'}
                        </p>
                      </div>
                    ))
                  ) : (
                    <p className="muted caption" style={{ margin: 0 }}>No reviews for this product yet.</p>
                  )}
                </div>
              );
            })()}
          </div>
        </Modal>
      )}
    </section>
  );
}
