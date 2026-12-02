import React, { useState, useEffect, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { Hero, KASHMIR_DISTRICT_OPTIONS } from './components/Hero';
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
import { fetchDistrictWeather, reverseGeocodeGPS } from './services/api';
import { OrchardLocation, WeatherData } from './types';

const DEFAULT_LOCATION: OrchardLocation = {
  lat: 33.7182,
  lon: 74.8322,
  district: 'Shopian',
  displayName: 'Shopian, Kashmir',
  isGps: false,
};

export const App: React.FC = () => {
  // Orchard Profile State
  const [variety, setVariety] = useState('Gala / Super Chief');
  const [rootType, setRootType] = useState('M9 (High-Density Dwarf)');
  const [growthStage, setGrowthStage] = useState('Green Tip');
  const [rainWarning, setRainWarning] = useState(false);

  // Live Location & Weather State (shared between Hero Weather Card & 7-Day Forecast)
  const [location, setLocation] = useState<OrchardLocation>(() => {
    try {
      const saved = localStorage.getItem('applecare_orchard_location');
      if (saved) return JSON.parse(saved) as OrchardLocation;
    } catch (_) {}
    return DEFAULT_LOCATION;
  });
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [weatherError, setWeatherError] = useState<string | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);

  // Store & Modals State
  const [storeRefreshKey, setStoreRefreshKey] = useState(0);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isOrderTrackerOpen, setIsOrderTrackerOpen] = useState(false);
  const [trackerQuery, setTrackerQuery] = useState('');
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isTankCalcOpen, setIsTankCalcOpen] = useState(false);
  const [isDealersOpen, setIsDealersOpen] = useState(false);
  const [isExpertsOpen, setIsExpertsOpen] = useState(false);

  const loadWeatherForLocation = useCallback(async (loc: OrchardLocation) => {
    setWeatherLoading(true);
    setWeatherError(null);
    try {
      const data = await fetchDistrictWeather(loc.lat, loc.lon, loc.district);
      setWeatherData(data);
      if (typeof data.rain_within_12_hours === 'boolean') {
        setRainWarning(data.rain_within_12_hours);
      }
    } catch (err: any) {
      setWeatherError(err?.message || 'Unable to fetch live weather forecast.');
    } finally {
      setWeatherLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWeatherForLocation(location);
    try {
      localStorage.setItem('applecare_orchard_location', JSON.stringify(location));
    } catch (_) {}
  }, [location, loadWeatherForLocation]);

  // Try automatic silent GPS detection on first visit if user has no saved location
  useEffect(() => {
    try {
      const saved = localStorage.getItem('applecare_orchard_location');
      if (saved) return;
    } catch (_) {}
    if (!('geolocation' in navigator)) return;

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        try {
          const geo = await reverseGeocodeGPS(latitude, longitude);
          setLocation({
            lat: latitude,
            lon: longitude,
            district: geo.district || 'Shopian',
            displayName: geo.name || `${geo.district || 'Kashmir'} (GPS)`,
            isGps: true,
          });
        } catch (_) {}
      },
      () => {
        // Ignore silent permission denial on initial page load
      },
      { enableHighAccuracy: false, timeout: 6000, maximumAge: 300000 }
    );
  }, []);

  const handleSelectDistrict = (districtName: string) => {
    const found = KASHMIR_DISTRICT_OPTIONS.find((d) => d.name === districtName) || KASHMIR_DISTRICT_OPTIONS[0];
    setLocation({
      lat: found.lat,
      lon: found.lon,
      district: found.name,
      displayName: `${found.name}, Kashmir`,
      isGps: false,
    });
  };

  const handleRequestGps = () => {
    if (!('geolocation' in navigator)) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setGpsLoading(true);
    const onSuccess = async (pos: GeolocationPosition) => {
      const { latitude, longitude } = pos.coords;
      try {
        const geo = await reverseGeocodeGPS(latitude, longitude);
        setLocation({
          lat: latitude,
          lon: longitude,
          district: geo.district || 'Custom Location',
          displayName: geo.name || `GPS (${latitude.toFixed(3)}°N, ${longitude.toFixed(3)}°E)`,
          isGps: true,
        });
      } catch (_) {
        setLocation({
          lat: latitude,
          lon: longitude,
          district: 'Custom Location',
          displayName: `GPS (${latitude.toFixed(3)}°N, ${longitude.toFixed(3)}°E)`,
          isGps: true,
        });
      } finally {
        setGpsLoading(false);
      }
    };

    const onError = () => {
      setGpsLoading(false);
      alert('Could not access GPS location. Please allow browser location permissions or select a district from the list.');
    };

    navigator.geolocation.getCurrentPosition(
      onSuccess,
      () => {
        navigator.geolocation.getCurrentPosition(onSuccess, onError, {
          enableHighAccuracy: true,
          timeout: 8000,
          maximumAge: 60000,
        });
      },
      { enableHighAccuracy: false, timeout: 6000, maximumAge: 120000 }
    );
  };

  const handleOrderPlaced = (orderNumber: string) => {
    setTrackerQuery(orderNumber);
    setIsOrderTrackerOpen(true);
  };

  return (
    <div className="applecare-app">
      {/* Top Navigation */}
      <Navbar onOpenCart={() => setIsCartOpen(true)} />

      {/* Hero Section: Orchard Profile + Live Location & Weather Card */}
      <Hero
        variety={variety}
        setVariety={setVariety}
        rootType={rootType}
        setRootType={setRootType}
        growthStage={growthStage}
        setGrowthStage={setGrowthStage}
        rainWarning={rainWarning}
        setRainWarning={setRainWarning}
        location={location}
        weatherData={weatherData}
        weatherLoading={weatherLoading}
        weatherError={weatherError}
        gpsLoading={gpsLoading}
        onSelectDistrict={handleSelectDistrict}
        onRequestGps={handleRequestGps}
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

      {/* 7-Day Forecast */}
      <WeatherForecast
        location={location}
        weatherData={weatherData}
        loading={weatherLoading}
        error={weatherError}
        gpsLoading={gpsLoading}
        onSelectDistrict={handleSelectDistrict}
        onRequestGps={handleRequestGps}
      />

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
        refreshKey={storeRefreshKey}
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
        onProductsChanged={() => setStoreRefreshKey((k) => k + 1)}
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
