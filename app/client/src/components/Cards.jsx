import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import EntityImage from './EntityImage.jsx';
import Stars from './Stars.jsx';
import PriceTag from './PriceTag.jsx';
import QtyStepper from './QtyStepper.jsx';
import { CheckIcon, ClockIcon, MapPinIcon } from './Icons.jsx';

export function BrandCard({ brand }) {
  return (
    <Link to={`/brands/${brand.store_id}`} className="market-card card-interactive">
      <EntityImage
        src={brand.image_url}
        alt={brand.brand_name}
        fallbackName={brand.brand_name}
        variant="logo"
        aspectClass="aspect-square"
        fit="cover"
        badge={brand.owner_name ? `by ${brand.owner_name}` : 'Local brand'}
      />
      <div className="market-card-body">
        <h3 className="market-card-title">{brand.brand_name}</h3>
        {brand.description && <p className="market-card-desc muted">{brand.description}</p>}
        <div className="market-card-meta">
          <Stars rating={brand.avg_rating} count={brand.reviews} />
        </div>
        <div className="market-card-foot">
          <span className="muted caption">by {brand.owner_name}</span>
          {brand.available_products != null && (
            <span className="pill-neutral mono">{brand.available_products} products</span>
          )}
        </div>
      </div>
    </Link>
  );
}

function parseCapabilities(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw.map((c) => `${c.operation} · ${c.material}`);
  return String(raw).split(',').map((s) => s.trim()).filter(Boolean);
}

export function MachineCard({ machine, variant = 'grid', action }) {
  const caps = parseCapabilities(machine.capabilities);
  const shownCaps = caps.slice(0, variant === 'row' ? 4 : 2);
  const extraCaps = caps.length - shownCaps.length;

  if (variant === 'row') {
    return (
      <article className="machine-row card-interactive">
        <div className="machine-row-media">
          <EntityImage
            src={machine.image_url}
            alt={machine.model}
            fallbackName={machine.type_name || machine.model}
            variant="card"
            aspectClass="aspect-[4/3]"
            fit="cover"
            badge={machine.type_name}
          />
        </div>
        <div className="machine-row-info">
          <div className="machine-row-top">
            <h3 className="machine-title">
              <Link to={`/equipment/${machine.eid}`}>{machine.model}</Link>
            </h3>
            {(machine.type_name || machine.condition) && (
              <div className="machine-pills-row">
                {machine.type_name && <span className="pill-neutral">{machine.type_name}</span>}
                {machine.condition && <span className="pill-neutral">{machine.condition} condition</span>}
              </div>
            )}
          </div>
          <p className="machine-loc muted">
            <MapPinIcon size={15} />
            <span>
              {machine.wname}
              {machine.city ? `, ${machine.city}` : ''}
              {machine.workshop_owner_name ? ` · ${machine.workshop_owner_name}` : ''}
            </span>
          </p>
          <div className="machine-row-meta">
            <Stars rating={machine.avg_rating} />
          </div>
          {shownCaps.length > 0 && (
            <div className="pill-group">
              {shownCaps.map((c, idx) => (
                <span key={idx} className="pill-subtle">{c}</span>
              ))}
              {extraCaps > 0 && <span className="pill-subtle muted">+{extraCaps} more</span>}
            </div>
          )}
        </div>
        <div className="machine-row-price">
          <div>
            <PriceTag value={machine.renting_price_per_hour} unit="/ hr" size="lg" />
            {machine.minimum_time_slot != null && (
              <div className="machine-min muted caption">
                <ClockIcon size={13} /> Minimum {machine.minimum_time_slot} min
              </div>
            )}
          </div>
          {action || (
            <Link to={`/equipment/${machine.eid}`} className="button">
              View &amp; book
            </Link>
          )}
        </div>
      </article>
    );
  }

  return (
    <Link to={`/equipment/${machine.eid}`} className="market-card card-interactive">
      <EntityImage
        src={machine.image_url}
        alt={machine.model}
        fallbackName={machine.type_name || machine.model}
        variant="card"
        aspectClass="aspect-[4/3]"
        fit="cover"
        badge={machine.type_name}
      />
      <div className="market-card-body">
        <h3 className="market-card-title">{machine.model}</h3>
        {(machine.type_name || machine.condition) && (
          <div className="machine-pills-row">
            {machine.type_name && <span className="pill-neutral">{machine.type_name}</span>}
            {machine.condition && <span className="pill-neutral">{machine.condition} condition</span>}
          </div>
        )}
        <p className="machine-loc muted caption">
          <MapPinIcon size={14} />
          <span>{machine.wname}{machine.city ? `, ${machine.city}` : ''}</span>
        </p>
        <div className="market-card-meta">
          <Stars rating={machine.avg_rating} />
        </div>
        {shownCaps.length > 0 && (
          <div className="pill-group">
            {shownCaps.map((c, idx) => (
              <span key={idx} className="pill-subtle">{c}</span>
            ))}
          </div>
        )}
        <div className="market-card-foot">
          <PriceTag value={machine.renting_price_per_hour} unit="/ hr" />
          {action}
        </div>
      </div>
    </Link>
  );
}

export function ProductCard({ product, canBuy = false, isGuest = false, onSelect, onAdd }) {
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(false), 2000);
    return () => clearTimeout(t);
  }, [added]);

  const stock = Number(product.stock_qty ?? 0);
  const outOfStock = stock <= 0;
  const lowStock = stock > 0 && stock <= 5;

  const handleAdd = () => {
    if (!onAdd || outOfStock) return;
    onAdd(product, qty);
    setAdded(true);
    setQty(1);
  };

  return (
    <article className="market-card product-card card-interactive">
      <button
        type="button"
        className="product-media-btn"
        onClick={() => onSelect?.(product)}
        aria-label={`View ${product.pname} details`}
      >
        <EntityImage
          src={product.image_url}
          alt={product.pname}
          fallbackName={product.pname}
          variant="card"
          aspectClass="aspect-[4/3]"
          fit="cover"
          badge={product.type || 'Product'}
        />
      </button>
      <div className="market-card-body">
        <button type="button" className="product-name-btn" onClick={() => onSelect?.(product)}>
          {product.pname}
        </button>
        {(product.type || product.weight) && (
          <p className="muted caption">
            {[product.type, product.weight ? `${product.weight} kg` : null].filter(Boolean).join(' · ')}
          </p>
        )}
        <div className="product-price-row">
          <PriceTag value={product.price} size="lg" />
          <span className={`badge ${outOfStock ? 'removed' : lowStock ? 'pending' : 'available'}`}>
            {outOfStock ? 'Out of stock' : lowStock ? `Low stock: ${stock}` : `${stock} in stock`}
          </span>
        </div>

        {canBuy && (
          <div className="product-buy-controls">
            <div className="product-buy-row">
              <QtyStepper value={qty} onChange={setQty} min={1} max={Math.max(1, stock)} disabled={outOfStock} />
              <button
                type="button"
                className={added ? 'secondary' : ''}
                disabled={outOfStock}
                onClick={handleAdd}
                style={{ flex: 1 }}
              >
                {added ? <><CheckIcon size={16} /> Added</> : 'Add to cart'}
              </button>
            </div>
            {added && (
              <Link to="/cart" className="caption view-cart-link">
                View cart
              </Link>
            )}
          </div>
        )}

        {isGuest && (
          <div className="product-buy-controls">
            <Link to="/login" className="button secondary" style={{ width: '100%' }}>
              Log in to buy
            </Link>
          </div>
        )}
      </div>
    </article>
  );
}

export function CardSkeleton({ count = 4, ratio = '4/3' }) {
  return (
    <div className="market-grid">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="market-card" aria-hidden="true">
          <div className="skeleton" style={{ aspectRatio: ratio, borderRadius: 0 }} />
          <div className="market-card-body">
            <div className="skeleton" style={{ height: 18, width: '72%' }} />
            <div className="skeleton" style={{ height: 14, width: '92%' }} />
            <div className="skeleton" style={{ height: 14, width: '48%' }} />
          </div>
        </div>
      ))}
    </div>
  );
}
