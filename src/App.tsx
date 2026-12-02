import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { DiagnosticUploader } from './components/DiagnosticUploader';
import { WeatherForecast } from './components/WeatherForecast';
import { SprayCalendar } from './components/SprayCalendar';
import { HiDensityStore } from './components/HiDensityStore';
import { Footer } from './components/Footer';
import { BottomDock } from './components/BottomDock';
import { CartModal } from './components/CartModal';
import { OrderTrackerModal } from './components/OrderTrackerModal';
import { AdminPortalModal } from './components/AdminPortalModal';
import { TankCalculatorModal } from './components/TankCalculatorModal';
import { DealersModal } from './components/DealersModal';
import { ExpertsModal } from './components/ExpertsModal';

export const App: React.FC = () => {
  // Orchard Profile State
  const [variety, setVariety] = useState('Gala / Super Chief');
  const [rootType, setRootType] = useState('M9 (High-Density Dwarf)');
  const [growthStage, setGrowthStage] = useState('Green Tip');
  const [rainWarning, setRainWarning] = useState(false);

  // Modals & Drawers State
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isOrderTrackerOpen, setIsOrderTrackerOpen] = useState(false);
  const [trackerQuery, setTrackerQuery] = useState('');
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isTankCalcOpen, setIsTankCalcOpen] = useState(false);
  const [isDealersOpen, setIsDealersOpen] = useState(false);
  const [isExpertsOpen, setIsExpertsOpen] = useState(false);

  const handleOrderPlaced = (orderNumber: string) => {
    setTrackerQuery(orderNumber);
    setIsOrderTrackerOpen(true);
  };

  return (
    <div className="applecare-app">
      {/* Top Navigation */}
      <Navbar
        onOpenAdmin={() => setIsAdminOpen(true)}
        onOpenCart={() => setIsCartOpen(true)}
      />

      {/* Hero Section & Orchard Profile */}
      <Hero
        variety={variety}
        setVariety={setVariety}
        rootType={rootType}
        setRootType={setRootType}
        growthStage={growthStage}
        setGrowthStage={setGrowthStage}
        rainWarning={rainWarning}
        setRainWarning={setRainWarning}
      />

      {/* Main Diagnostic Panel */}
      <main>
        <DiagnosticUploader
          variety={variety}
          rootType={rootType}
          growthStage={growthStage}
          rainWarning={rainWarning}
        />
      </main>

      {/* 7-Day Agro-Meteorological Spray Window Forecast */}
      <WeatherForecast />

      {/* 8-Stage Annual Spray Calendar (Collapsed by default, opens on click) */}
      <SprayCalendar
        isOpen={isCalendarOpen}
        onToggle={() => setIsCalendarOpen((prev) => !prev)}
        onOpenTankCalc={() => setIsTankCalcOpen(true)}
        onOpenDealers={() => setIsDealersOpen(true)}
        onOpenExperts={() => setIsExpertsOpen(true)}
      />

      {/* High-Density (HDP) Orchard Store */}
      <HiDensityStore
        onOpenCart={() => setIsCartOpen(true)}
        onOpenTrackOrder={() => {
          setTrackerQuery('');
          setIsOrderTrackerOpen(true);
        }}
        onOpenAdmin={() => setIsAdminOpen(true)}
      />

      {/* Footer */}
      <Footer />

      {/* Bottom App Navigation Dock */}
      <BottomDock
        onOpenSprayCalendar={() => {
          setIsCalendarOpen(true);
          setTimeout(() => {
            document.getElementById('sprayCalendarSection')?.scrollIntoView({ behavior: 'smooth' });
          }, 50);
        }}
        onOpenTankCalc={() => setIsTankCalcOpen(true)}
        onOpenDealers={() => setIsDealersOpen(true)}
        onOpenExperts={() => setIsExpertsOpen(true)}
        onOpenAdmin={() => setIsAdminOpen(true)}
      />

      {/* Modals & Dialogs */}
      <CartModal
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onOrderPlaced={handleOrderPlaced}
      />

      <OrderTrackerModal
        isOpen={isOrderTrackerOpen}
        onClose={() => setIsOrderTrackerOpen(false)}
        initialQuery={trackerQuery}
      />

      <AdminPortalModal
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
      />

      <TankCalculatorModal
        isOpen={isTankCalcOpen}
        onClose={() => setIsTankCalcOpen(false)}
      />

      <DealersModal
        isOpen={isDealersOpen}
        onClose={() => setIsDealersOpen(false)}
      />

      <ExpertsModal
        isOpen={isExpertsOpen}
        onClose={() => setIsExpertsOpen(false)}
      />
    </div>
  );
};
export default App;
