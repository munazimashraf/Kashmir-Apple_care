import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';
import { AppLanguage } from '../types';

interface NavbarProps {
  onOpenAdmin: () => void;
  onOpenCart: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenAdmin, onOpenCart }) => {
  const { language, setLanguage, t } = useLanguage();
  const { totalCount } = useCart();

  return (
    <header className="topbar">
      <div className="shell nav">
        <div className="brand">
          <span className="brand-mark">🍏</span>
          <span>{t('brand_title', 'AppleCare Kashmir')}</span>
        </div>

        <div className="nav-badges">
          <button
            type="button"
            className="topbar-admin-pill"
            onClick={onOpenAdmin}
            title="Admin Login / Portal"
          >
            🔐 <span>Admin</span>
          </button>

          {totalCount > 0 && (
            <button
              type="button"
              className="topbar-admin-pill"
              onClick={onOpenCart}
              title="Shopping Cart"
              style={{ background: '#ecfdf5', borderColor: '#a7f3d0', color: '#047857' }}
            >
              🛒 <span>Cart ({totalCount})</span>
            </button>
          )}

          <div className="lang-selector-wrap" title="Select Application Language / زبان منتخب کریں">
            <span style={{ fontSize: '11px', opacity: 0.8 }}>🌐</span>
            <select
              aria-label="Language Selector"
              className="lang-select"
              value={language}
              onChange={(e) => setLanguage(e.target.value as AppLanguage)}
            >
              <option value="en">English</option>
              <option value="ur">اردو</option>
              <option value="ks">کٲشُر</option>
            </select>
          </div>
        </div>
      </div>
    </header>
  );
};
