import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { useCart } from '../context/CartContext';

interface BottomDockProps {
  onOpenSprayCalendar: () => void;
  onOpenTankCalc: () => void;
  onOpenDealers: () => void;
  onOpenExperts: () => void;
  onOpenAdmin: () => void;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  onOpenSprayCalendar,
  onOpenTankCalc,
  onOpenDealers,
  onOpenExperts,
  onOpenAdmin,
}) => {
  const { t } = useLanguage();
  const { totalCount } = useCart();

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <nav className="bottom-dock-nav" id="appBottomNav" aria-label="Bottom Navigation">
      <div className="bottom-dock-shell">
        <button
          type="button"
          className="dock-link"
          onClick={() => scrollTo('dropzone')}
          title="AI Diagnostic"
        >
          {t('nav_diag', '🔬 AI Diagnostic')}
        </button>

        <button
          type="button"
          className="dock-link"
          onClick={() => scrollTo('sprayForecastSection')}
          title="7-Day Forecast"
        >
          {t('nav_forecast', '🌦️ 7-Day Forecast')}
        </button>

        <button
          type="button"
          className="dock-link"
          onClick={onOpenSprayCalendar}
          title="Spray Calendar"
        >
          {t('nav_calendar', '📅 Spray Calendar')}
        </button>

        <button
          type="button"
          className="dock-link"
          onClick={() => scrollTo('hdStoreSection')}
          title="Hi-Density Store"
        >
          🍎 {t('nav_store', 'Hi-Density Store')}
          {totalCount > 0 && <span className="nav-cart-badge">{totalCount}</span>}
        </button>

        <button
          type="button"
          className="dock-link"
          onClick={onOpenTankCalc}
          title="Tank Calc"
        >
          {t('nav_tank', '⚖️ Tank Calc')}
        </button>

        <button
          type="button"
          className="dock-link"
          onClick={onOpenDealers}
          title="Nearest Dealers"
        >
          {t('nav_dealers', '🏪 Nearest Dealers')}
        </button>

        <button
          type="button"
          className="dock-link"
          onClick={onOpenExperts}
          title="Talk to Expert"
        >
          {t('nav_expert', '📞 Talk to Expert')}
        </button>

        <button
          type="button"
          className="dock-link dock-admin-btn"
          onClick={onOpenAdmin}
          title="Admin Portal"
        >
          {t('nav_admin', '🔐 Admin Portal')}
        </button>
      </div>
    </nav>
  );
};
