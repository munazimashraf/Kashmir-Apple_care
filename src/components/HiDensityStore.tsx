import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { fetchStoreProducts } from '../services/api';
import { StoreProduct } from '../types';

interface HiDensityStoreProps {
  onOpenCart: () => void;
  onOpenTrackOrder: () => void;
  onOpenAdmin: () => void;
}

const FALLBACK_PRODUCTS: StoreProduct[] = [
  {
    id: 'prod_1',
    name: 'Red Velox / Gala Schnico on M9 Rootstock',
    category: 'Rootstocks & Trees',
    size: '2-Year Feathered (7+ branches, Dutch standard)',
    price: 480,
    image_url: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=600&q=80',
    description: 'Certified virus-free feathered high-density apple tree on M9 clonal rootstock. Pre-trained branch angles for rapid year-2 fruiting and intensive production.',
    stock_quantity: 850,
    in_stock: true,
    badge: 'Certified Virus-Free',
  },
  {
    id: 'prod_2',
    name: 'King Roat / Jeromine on M9 T337 Rootstock',
    category: 'Rootstocks & Trees',
    size: '2-Year Feathered (High Colour Clone)',
    price: 495,
    image_url: 'https://images.unsplash.com/photo-1570913149827-d2ac84ab3f9a?auto=format&fit=crop&w=600&q=80',
    description: 'Intense red color strain with 100% block color development even in inner canopy. Ideal for Kashmir high-altitude karewa orchards.',
    stock_quantity: 620,
    in_stock: true,
    badge: 'Premium Clone',
  },
  {
    id: 'prod_3',
    name: 'Pre-Stressed Concrete Trellis Posts (RCC Poles)',
    category: 'Trellis & Support',
    size: '12 ft Length · 8.5cm x 9.5cm Section · 4 High-Tensile Strands',
    price: 680,
    image_url: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=600&q=80',
    description: 'Vibrated pre-stressed concrete poles engineered for high-density trellis support. Resistant to heavy snow load and high-wind gusts across Kashmir valleys.',
    stock_quantity: 450,
    in_stock: true,
    badge: 'Snow-Load Certified',
  },
  {
    id: 'prod_4',
    name: 'High-Tensile Trellis Wire (Class III Galvanized)',
    category: 'Trellis & Support',
    size: '2.5 mm Diameter · 25 kg Coil (~650 Metres)',
    price: 3650,
    image_url: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=600&q=80',
    description: 'Zinc-aluminum coated high-tensile wire with minimal elongation under heavy crop load. 20+ year anti-corrosion life against sulfur and copper sprays.',
    stock_quantity: 120,
    in_stock: true,
    badge: '20-Year Anti-Rust',
  },
  {
    id: 'prod_5',
    name: 'Anti-Hail Netting (Crystal / Grey HD Polyethylene)',
    category: 'Hail Protection',
    size: '3m x 100m Roll · 55 g/m² · UV Stabilized 5-Year Warranty',
    price: 4850,
    image_url: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=600&q=80',
    description: 'Woven monofilament anti-hail net. Shields high-density canopy from hailstone damage, severe sun scald, and bird pecking without restricting photosynthesis.',
    stock_quantity: 85,
    in_stock: true,
    badge: 'Hail & Sun Scald Shield',
  },
  {
    id: 'prod_6',
    name: 'Pressure-Compensating (PC) Drip Lateral Pipe',
    category: 'Drip Irrigation',
    size: '16 mm Diameter · 100 Metre Coil · 0.6m Dripper Spacing (2 LPH)',
    price: 1850,
    image_url: 'https://images.unsplash.com/photo-1523301343968-6a6ebf63c672?auto=format&fit=crop&w=600&q=80',
    description: 'Self-flushing pressure compensating dripline engineered for undulating orchard slopes. Uniform water and soluble fertilizer delivery along entire tree row.',
    stock_quantity: 210,
    in_stock: true,
    badge: 'Uniform Drip Fertigation',
  },
  {
    id: 'prod_7',
    name: 'Swiss Precision Bypass Pruning Secateur (Felco 2 Type)',
    category: 'Tools & Nutrition',
    size: 'High-Carbon Hardened Steel Blade · 25mm Cut Capacity',
    price: 1250,
    image_url: 'https://images.unsplash.com/photo-1617576683096-00fc8eecb3af?auto=format&fit=crop&w=600&q=80',
    description: 'Professional ergonomic anvil pruner delivering razor-sharp clean cambium cuts that heal quickly without bark tearing. Replaceable blade and shock absorber.',
    stock_quantity: 160,
    in_stock: true,
    badge: 'Pro Orchard Tool',
  },
  {
    id: 'prod_8',
    name: 'Battery-Operated Orchard Knapsack Sprayer (16 Litre)',
    category: 'Tools & Nutrition',
    size: '16 Litre Tank · 12V 12Ah Battery · Dual Diaphragm Pump (6 Bar)',
    price: 3400,
    image_url: 'https://images.unsplash.com/photo-1592417817098-8f3d69102657?auto=format&fit=crop&w=600&q=80',
    description: 'High-pressure continuous mist sprayer with telescopic stainless steel lance and brass cone nozzles. Covers 25–30 full tanks per battery charge.',
    stock_quantity: 95,
    in_stock: true,
    badge: 'Rechargeable High-Pressure',
  },
];

const CATEGORIES = [
  'All',
  'Rootstocks & Trees',
  'Trellis & Support',
  'Drip Irrigation',
  'Hail Protection',
  'Tools & Nutrition',
];

export const HiDensityStore: React.FC<HiDensityStoreProps> = ({
  onOpenCart,
  onOpenTrackOrder,
  onOpenAdmin,
}) => {
  const { t } = useLanguage();
  const { addToCart, totalCount } = useCart();
  const [products, setProducts] = useState<StoreProduct[]>(FALLBACK_PRODUCTS);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [addedNotice, setAddedNotice] = useState<string | null>(null);

  const loadProducts = async () => {
    try {
      const data = await fetchStoreProducts(
        selectedCategory === 'All' ? undefined : selectedCategory,
        searchQuery.trim() || undefined
      );
      if (data && data.length > 0) {
        setProducts(data);
      } else {
        // filter fallback products
        let list = FALLBACK_PRODUCTS;
        if (selectedCategory !== 'All') {
          list = list.filter((p) => p.category === selectedCategory);
        }
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          list = list.filter(
            (p) =>
              p.name.toLowerCase().includes(q) ||
              p.description.toLowerCase().includes(q) ||
              p.size.toLowerCase().includes(q)
          );
        }
        setProducts(list);
      }
    } catch (_) {
      // Local fallback
      let list = FALLBACK_PRODUCTS;
      if (selectedCategory !== 'All') {
        list = list.filter((p) => p.category === selectedCategory);
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        list = list.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q) ||
            p.size.toLowerCase().includes(q)
        );
      }
      setProducts(list);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [selectedCategory, searchQuery]);

  const handleAddToCart = (product: StoreProduct) => {
    addToCart(product, 1);
    setAddedNotice(product.id);
    setTimeout(() => {
      setAddedNotice((cur) => (cur === product.id ? null : cur));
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
              Direct procurement of Dutch & Italian standard high-density apple rootstocks (M9/MM106), certified trellis systems, drip fertigation laterals, and anti-hail protective netting across Kashmir.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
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
          {/* Category Tabs */}
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`orchard-btn ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
                style={{ padding: '6px 14px', fontSize: '12.5px', borderRadius: '99px' }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search Input */}
          <div style={{ minWidth: '260px' }}>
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

        {/* Products Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: '20px' }}>
          {products.map((p) => (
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
                transition: 'transform 0.2s, box-shadow 0.2s',
              }}
            >
              {/* Product Image */}
              <div style={{ position: 'relative', width: '100%', height: '180px', overflow: 'hidden', background: '#e2e8f0' }}>
                <img
                  src={p.image_url}
                  alt={p.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  loading="lazy"
                  onError={(e) => {
                    // Fallback image if broken
                    (e.target as HTMLImageElement).src =
                      'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=600&q=80';
                  }}
                />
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
                      backdropFilter: 'blur(4px)',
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

              {/* Product Body */}
              <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                <div style={{ fontSize: '11px', fontWeight: 750, color: '#047857', textTransform: 'uppercase', marginBottom: '4px' }}>
                  {p.category}
                </div>
                <h4 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--deep)', margin: '0 0 6px', lineHeight: '1.3' }}>
                  {p.name}
                </h4>
                <div style={{ fontSize: '11px', color: 'var(--muted)', fontWeight: 600, marginBottom: '8px' }}>
                  📏 {p.size}
                </div>
                <p style={{ fontSize: '12px', color: 'var(--ink)', opacity: 0.85, margin: '0 0 14px', flex: 1, lineHeight: '1.45' }}>
                  {p.description}
                </p>

                {/* Price & Add to Cart */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', borderTop: '1px solid var(--line)' }}>
                  <div>
                    <div style={{ fontSize: '9.5px', color: 'var(--muted)', fontWeight: 750 }}>ORCHARD PRICE</div>
                    <b style={{ fontSize: '18px', color: 'var(--deep)' }}>₹{p.price.toLocaleString('en-IN')}</b>
                  </div>

                  <button
                    type="button"
                    className="btn primary"
                    onClick={() => handleAddToCart(p)}
                    style={{
                      padding: '8px 14px',
                      fontSize: '12px',
                      fontWeight: 750,
                      borderRadius: '10px',
                      background: addedNotice === p.id ? '#059669' : undefined,
                    }}
                  >
                    {addedNotice === p.id ? '✓ Added' : '＋ Add to Cart'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
