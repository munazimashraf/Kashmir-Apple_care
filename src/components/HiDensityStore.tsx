import React, { useState, useEffect, useCallback } from 'react';
import { useCart } from '../context/CartContext';
import { fetchStoreProducts } from '../services/api';
import { ProductSizeVariant, StoreProduct } from '../types';

interface HiDensityStoreProps {
  refreshKey?: number;
  onOpenCart: () => void;
  onOpenTrackOrder: () => void;
  onOpenAdmin: () => void;
}

const CATEGORIES = [
  'All',
  'Rootstocks & Trees',
  'Trellis & Support',
  'Drip Irrigation',
  'Hail Protection',
  'Tools & Nutrition',
];

export const HiDensityStore: React.FC<HiDensityStoreProps> = ({
  refreshKey = 0,
  onOpenCart,
  onOpenTrackOrder,
  onOpenAdmin,
}) => {
  const { addToCart, totalCount } = useCart();
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVariantIdx, setSelectedVariantIdx] = useState<Record<string, number>>({});
  const [addedNotice, setAddedNotice] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await fetchStoreProducts(
        selectedCategory === 'All' ? undefined : selectedCategory,
        searchQuery.trim() || undefined
      );
      setProducts(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setProducts([]);
      setErrorMsg(err?.message || 'Unable to load store products from server.');
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, searchQuery]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts, refreshKey]);

  const getProductVariants = (p: StoreProduct): ProductSizeVariant[] => {
    if (p.size_variants && p.size_variants.length > 0) {
      return p.size_variants;
    }
    return [{ size: p.size, price: p.price }];
  };

  const handleAddToCart = (product: StoreProduct, variant: ProductSizeVariant) => {
    if (!product.in_stock) return;
    addToCart(product, 1, variant.size, variant.price);
    const noticeKey = `${product.id}::${variant.size}`;
    setAddedNotice(noticeKey);
    setTimeout(() => {
      setAddedNotice((cur) => (cur === noticeKey ? null : cur));
    }, 1200);
  };

  return (
    <section className="store-section shell" id="hdStoreSection" style={{ marginTop: '36px' }}>
      <div className="store-panel" style={{ background: '#fff', border: '1px solid var(--line)', borderRadius: '24px', padding: '30px' }}>
        {/* Store Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
          <div>
            <div className="eyebrow">🍎 Calibrated Orchard Inputs</div>
            <h2 style={{ fontSize: '26px', fontWeight: 850, color: 'var(--deep)', margin: '4px 0 8px' }}>
              High-Density (HDP) Orchard Store
            </h2>
            <p style={{ color: 'var(--muted)', fontSize: '13.5px', maxWidth: '640px' }}>
              Direct procurement of high-density apple rootstocks (M9/MM106), certified trellis systems, drip fertigation laterals, and anti-hail protective netting across Kashmir.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn secondary"
              onClick={onOpenTrackOrder}
              style={{ padding: '9px 15px', fontSize: '13px', fontWeight: 750 }}
            >
              📦 Track Order
            </button>
            <button
              type="button"
              className="btn primary"
              onClick={onOpenCart}
              style={{ padding: '9px 16px', fontSize: '13px', fontWeight: 750 }}
            >
              🛒 View Cart ({totalCount})
            </button>
            <button
              type="button"
              className="btn secondary"
              onClick={onOpenAdmin}
              style={{ padding: '9px 14px', fontSize: '12.5px', fontWeight: 750 }}
              title="Store Admin Login"
            >
              🔐 Admin Login
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '24px' }}>
          <div className="orchard-btn-group">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`orchard-btn ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div style={{ minWidth: '260px', flex: '0 1 300px' }}>
            <input
              type="text"
              placeholder="Search products, rootstocks, wire…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="store-search-input"
              style={{ width: '100%', padding: '8px 14px', fontSize: '13px', borderRadius: '10px', border: '1px solid var(--line)' }}
            />
          </div>
        </div>

        {/* Store States: Loading / Error / Empty / Products Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '40px 16px', color: 'var(--muted)', fontSize: '13.5px' }}>
            Loading live store catalog…
          </div>
        ) : errorMsg ? (
          <div style={{ textAlign: 'center', padding: '32px 16px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '14px', color: '#b91c1c' }}>
            <div style={{ fontWeight: 750, marginBottom: '8px' }}>⚠️ Could not load store catalog</div>
            <div style={{ fontSize: '12.5px', marginBottom: '12px' }}>{errorMsg}</div>
            <button type="button" className="btn secondary" onClick={loadProducts}>
              Retry
            </button>
          </div>
        ) : products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '44px 20px', background: 'var(--bg)', border: '1px dashed var(--line)', borderRadius: '16px', color: 'var(--muted)' }}>
            <div style={{ fontSize: '32px', marginBottom: '8px' }}>🍏</div>
            <b style={{ fontSize: '15px', color: 'var(--deep)', display: 'block', marginBottom: '6px' }}>
              No products listed yet
            </b>
            <p style={{ fontSize: '12.5px', maxWidth: '460px', margin: '0 auto 14px' }}>
              {searchQuery || selectedCategory !== 'All'
                ? 'No items matched your current filter or search.'
                : 'Products added by the store administrator will appear here for live ordering.'}
            </p>
            {(searchQuery || selectedCategory !== 'All') && (
              <button
                type="button"
                className="btn ghost"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: '20px' }}>
            {products.map((p) => {
              const variants = getProductVariants(p);
              const activeIdx = Math.min(selectedVariantIdx[p.id] ?? 0, variants.length - 1);
              const activeVariant = variants[activeIdx] || { size: p.size, price: p.price };
              const noticeKey = `${p.id}::${activeVariant.size}`;

              return (
                <div
                  key={p.id}
                  className="store-product-card"
                  style={{
                    background: 'var(--bg)',
                    border: '1px solid var(--line)',
                    borderRadius: '16px',
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <div style={{ position: 'relative', width: '100%', height: '180px', overflow: 'hidden', background: '#e2e8f0' }}>
                    {p.image_url ? (
                      <img
                        src={p.image_url}
                        alt={p.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        loading="lazy"
                      />
                    ) : (
                      <div style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', fontSize: '36px' }}>
                        🍏
                      </div>
                    )}
                    {p.badge && (
                      <span
                        style={{
                          position: 'absolute',
                          top: '10px',
                          left: '10px',
                          background: 'rgba(6, 78, 59, 0.92)',
                          color: '#d9f99d',
                          fontSize: '10px',
                          fontWeight: 800,
                          padding: '3px 8px',
                          borderRadius: '6px',
                        }}
                      >
                        {p.badge}
                      </span>
                    )}
                    <span
                      style={{
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        background: p.in_stock ? 'rgba(5, 150, 105, 0.92)' : 'rgba(220, 38, 38, 0.92)',
                        color: '#fff',
                        fontSize: '10px',
                        fontWeight: 750,
                        padding: '3px 8px',
                        borderRadius: '6px',
                      }}
                    >
                      {p.in_stock ? 'In Stock' : 'Out of Stock'}
                    </span>
                  </div>

                  <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <div style={{ fontSize: '11px', fontWeight: 750, color: '#047857', textTransform: 'uppercase', marginBottom: '4px' }}>
                      {p.category}
                    </div>
                    <h4 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--deep)', margin: '0 0 8px', lineHeight: '1.3' }}>
                      {p.name}
                    </h4>

                    {/* Size Options */}
                    {variants.length > 1 ? (
                      <div style={{ marginBottom: '10px' }}>
                        <div style={{ fontSize: '10.5px', fontWeight: 750, color: 'var(--muted)', marginBottom: '5px', textTransform: 'uppercase' }}>
                          Select Size:
                        </div>
                        <div className="orchard-btn-group">
                          {variants.map((v, vIdx) => (
                            <button
                              key={`${v.size}-${vIdx}`}
                              type="button"
                              className={`orchard-btn ${activeIdx === vIdx ? 'active' : ''}`}
                              style={{ padding: '4px 10px', fontSize: '11.5px' }}
                              onClick={() =>
                                setSelectedVariantIdx((prev) => ({
                                  ...prev,
                                  [p.id]: vIdx,
                                }))
                              }
                            >
                              {v.size} · ₹{Number(v.price).toLocaleString('en-IN')}
                            </button>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 600, marginBottom: '8px' }}>
                        📏 {activeVariant.size}
                      </div>
                    )}

                    {p.description && (
                      <p style={{ fontSize: '12px', color: 'var(--ink)', opacity: 0.85, margin: '0 0 14px', flex: 1, lineHeight: '1.45' }}>
                        {p.description}
                      </p>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', marginTop: 'auto', borderTop: '1px solid var(--line)' }}>
                      <div>
                        <div style={{ fontSize: '9.5px', color: 'var(--muted)', fontWeight: 750 }}>
                          ORCHARD PRICE ({activeVariant.size})
                        </div>
                        <b style={{ fontSize: '18px', color: 'var(--deep)' }}>
                          ₹{Number(activeVariant.price).toLocaleString('en-IN')}
                        </b>
                      </div>

                      <button
                        type="button"
                        disabled={!p.in_stock}
                        className="btn primary"
                        onClick={() => handleAddToCart(p, activeVariant)}
                        style={{
                          padding: '8px 14px',
                          fontSize: '12px',
                          fontWeight: 750,
                          borderRadius: '10px',
                          background: addedNotice === noticeKey ? '#059669' : undefined,
                          opacity: p.in_stock ? 1 : 0.5,
                        }}
                      >
                        {!p.in_stock ? 'Unavailable' : addedNotice === noticeKey ? '✓ Added' : '＋ Add to Cart'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
