import React, { useEffect, useMemo, useState } from 'react';
import { products as allProducts, priceRanges, finishes, sortOptions } from '/data.js';

const formatRupees = (value) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(value);

function useOutsideClick(ref, onOutside) {
  useEffect(() => {
    function handleClick(e) {
      if (!ref.current) return;
      if (!ref.current.contains(e.target)) {
        onOutside?.();
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [ref, onOutside]);
}

const IconFilter = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polygon points="22 3 2 3 10 12 10 19 14 21 14 12 22 3"></polygon>
  </svg>
);

const IconChevronDown = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="6 9 12 15 18 9"></polyline>
  </svg>
);

function Checkbox({ checked, onChange, label, count, id }) {
  return (
    <label className="checkbox" htmlFor={id}>
      <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span>{label}</span>
      {typeof count === 'number' && <span className="count">({count})</span>}
    </label>
  );
}

function Swatches({ finishIds }) {
  return (
    <div className="swatches">
      {finishIds.slice(0, 6).map((fid) => {
        const f = finishes.find((x) => x.id === fid);
        return <span key={fid} className="swatch" style={{ background: f?.swatch || '#ddd' }} title={f?.label} />;
      })}
    </div>
  );
}

function Card({ product }) {
  return (
    <div className="card">
      <div className="card-media" aria-label="Product image placeholder">
        {product.installationAvailable && <span className="badge">INSTALLATION AVAILABLE</span>}
        {/* Simple geometric placeholder */}
        <svg width="120" height="120" viewBox="0 0 120 120" aria-hidden>
          <defs>
            <linearGradient id={`grad-${product.id}`} x1="0" x2="1">
              <stop offset="0%" stopColor="#ececec" />
              <stop offset="100%" stopColor="#f6f6f6" />
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="120" height="120" fill={`url(#grad-${product.id})`} rx="16" />
          <circle cx="70" cy="50" r="18" fill="#1f2937" />
          <rect x="26" y="72" width="68" height="10" rx="5" fill="#d6d6d6" />
        </svg>
      </div>

      <Swatches finishIds={product.finishes} />

      <div className="card-title">{product.title}</div>
      <div className="card-subtitle">{product.subtitle}</div>

      <div className="price-row">
        <div className="price">{formatRupees(product.price)}</div>
      </div>
      <div className="price-row">
        <div className="list-price">List {formatRupees(product.listPrice)}</div>
        <div className="discount">{product.discountPct}% OFF</div>
      </div>
      <div className="tax-note">Inclusive of all taxes</div>
    </div>
  );
}

function computeCounts(data) {
  const priceCounts = new Map();
  const finishCounts = new Map();

  for (const r of priceRanges) priceCounts.set(r.id, 0);
  for (const f of finishes) finishCounts.set(f.id, 0);

  for (const p of data) {
    for (const r of priceRanges) {
      if (p.price >= r.min && p.price <= r.max) {
        priceCounts.set(r.id, priceCounts.get(r.id) + 1);
      }
    }
    for (const f of p.finishes) {
      finishCounts.set(f, (finishCounts.get(f) || 0) + 1);
    }
  }

  return { priceCounts, finishCounts };
}

export default function App() {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [activePriceRanges, setActivePriceRanges] = useState(() => new Set());
  const [activeFinishes, setActiveFinishes] = useState(() => new Set());
  const [sort, setSort] = useState('featured');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = React.useRef(null);
  useOutsideClick(dropdownRef, () => setDropdownOpen(false));

  const { priceCounts, finishCounts } = useMemo(() => computeCounts(allProducts), []);

  const filtered = useMemo(() => {
    let items = allProducts.slice();

    if (activePriceRanges.size > 0) {
      const selectedRanges = priceRanges.filter((r) => activePriceRanges.has(r.id));
      items = items.filter((p) => selectedRanges.some((r) => p.price >= r.min && p.price <= r.max));
    }

    if (activeFinishes.size > 0) {
      items = items.filter((p) => p.finishes.some((f) => activeFinishes.has(f)));
    }

    switch (sort) {
      case 'price-desc':
        items.sort((a, b) => b.price - a.price);
        break;
      case 'price-asc':
        items.sort((a, b) => a.price - b.price);
        break;
      case 'az':
        items.sort((a, b) => a.title.localeCompare(b.title));
        break;
      case 'za':
        items.sort((a, b) => b.title.localeCompare(a.title));
        break;
      default:
        break; // featured = keep order
    }
    return items;
  }, [activePriceRanges, activeFinishes, sort]);

  function toggleSet(setter, currentSet, id, enabled) {
    const next = new Set(currentSet);
    if (enabled) next.add(id); else next.delete(id);
    setter(next);
  }

  const resultCount = filtered.length;

  return (
    <div className="container">
      <p className="header">Kohler handshowers are best known for their versatile spray options and elegant design.</p>

      <div className="toolbar">
        <div className="toolbar-left">
          <button className="button-ghost hide-desktop" onClick={() => setMobileFiltersOpen((v) => !v)}>
            <IconFilter /> {mobileFiltersOpen ? 'Hide Filters' : 'Show Filters'}
          </button>
          <span className="muted">{resultCount} Results</span>
        </div>

        <div className="toolbar-right">
          <div className={`dropdown ${dropdownOpen ? 'open' : ''}`} ref={dropdownRef}>
            <button className="dropdown-button" onClick={() => setDropdownOpen((v) => !v)}>
              Sort By: {sortOptions.find((o) => o.id === sort)?.label} <IconChevronDown />
            </button>
            <div className="dropdown-menu">
              {sortOptions.map((opt) => (
                <div
                  key={opt.id}
                  className={`dropdown-item ${sort === opt.id ? 'active' : ''}`}
                  onClick={() => {
                    setSort(opt.id);
                    setDropdownOpen(false);
                  }}
                >
                  {opt.label}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="layout">
        <aside className={`sidebar ${mobileFiltersOpen ? 'open' : ''}`}>
          <div className="section">
            <div className="section-title">Price Range</div>
            <div className="filter-group">
              {priceRanges.map((r) => (
                <Checkbox
                  key={r.id}
                  id={`price-${r.id}`}
                  checked={activePriceRanges.has(r.id)}
                  onChange={(on) => toggleSet(setActivePriceRanges, activePriceRanges, r.id, on)}
                  label={r.label}
                  count={priceCounts.get(r.id) || 0}
                />
              ))}
            </div>
          </div>

          <div className="section">
            <div className="section-title">Color/Finish</div>
            <div className="filter-group">
              {finishes.map((f) => (
                <Checkbox
                  key={f.id}
                  id={`finish-${f.id}`}
                  checked={activeFinishes.has(f.id)}
                  onChange={(on) => toggleSet(setActiveFinishes, activeFinishes, f.id, on)}
                  label={f.label}
                  count={finishCounts.get(f.id) || 0}
                />
              ))}
            </div>
          </div>
        </aside>

        <main>
          <div className="products">
            {filtered.map((p) => (
              <Card key={p.id} product={p} />)
            )}
          </div>
        </main>
      </div>

      <div className="page-end" />
    </div>
  );
}