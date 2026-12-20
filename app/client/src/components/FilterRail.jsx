import { ChevronIcon, FilterIcon } from './Icons.jsx';

export function FilterRail({ title = 'Filters', onReset, hasActive = false, footer, children }) {
  return (
    <aside className="filter-rail" aria-label={title}>
      <div className="filter-rail-head">
        <span className="filter-rail-title">
          <FilterIcon size={16} /> {title}
        </span>
        {hasActive && onReset && (
          <button type="button" className="link caption" onClick={onReset}>
            Clear all
          </button>
        )}
      </div>
      <div className="filter-rail-sections">{children}</div>
      {footer && <div className="filter-rail-foot">{footer}</div>}
    </aside>
  );
}

export function FilterSection({ title, children }) {
  return (
    <div className="filter-section">
      <h4>{title}</h4>
      <div className="filter-section-body">{children}</div>
    </div>
  );
}

export function ResultsBar({ count, noun = 'results', sort, onSortChange, sortOptions }) {
  return (
    <div className="results-bar">
      <span className="results-count">
        <strong className="mono">{count}</strong> {count === 1 ? noun.replace(/s$/, '') : noun}
      </span>
      {sortOptions && onSortChange && (
        <label className="results-sort">
          <span className="muted caption">Sort by</span>
          <span className="select-wrap">
            <select value={sort} onChange={(e) => onSortChange(e.target.value)}>
              {sortOptions.map(([val, label]) => (
                <option key={val} value={val}>{label}</option>
              ))}
            </select>
            <ChevronIcon size={15} className="select-caret" />
          </span>
        </label>
      )}
    </div>
  );
}

export function Chips({ items = [], active, onSelect, allLabel = 'All' }) {
  return (
    <div className="chips-row" role="group" aria-label="Filter categories">
      <button
        type="button"
        className={`chip ${!active ? 'active' : ''}`}
        aria-pressed={!active}
        onClick={() => onSelect('')}
      >
        {allLabel}
      </button>
      {items.map((item) => {
        const value = typeof item === 'string' ? item : item.value;
        const label = typeof item === 'string' ? item : item.label;
        const isOn = active === value;
        return (
          <button
            key={value}
            type="button"
            className={`chip ${isOn ? 'active' : ''}`}
            aria-pressed={isOn}
            onClick={() => onSelect(isOn ? '' : value)}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
