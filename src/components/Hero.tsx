import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { OrchardLocation, WeatherData } from '../types';

export const KASHMIR_DISTRICT_OPTIONS = [
  { name: 'Shopian', label: 'Shopian (Apple Bowl)', lat: 33.7182, lon: 74.8322 },
  { name: 'Sopore', label: 'Sopore (Fruit Mandi)', lat: 34.2981, lon: 74.4716 },
  { name: 'Baramulla', label: 'Baramulla', lat: 34.2088, lon: 74.3436 },
  { name: 'Pulwama', label: 'Pulwama (South Valley)', lat: 33.8731, lon: 74.8987 },
  { name: 'Anantnag', label: 'Anantnag', lat: 33.7311, lon: 75.1487 },
  { name: 'Kulgam', label: 'Kulgam (Noorabad)', lat: 33.645, lon: 75.018 },
  { name: 'Srinagar', label: 'Srinagar', lat: 34.0837, lon: 74.7973 },
  { name: 'Budgam', label: 'Budgam', lat: 34.015, lon: 74.717 },
  { name: 'Kupwara', label: 'Kupwara', lat: 34.5262, lon: 74.2546 },
  { name: 'Ganderbal', label: 'Ganderbal', lat: 34.2165, lon: 74.7816 },
  { name: 'Bandipora', label: 'Bandipora', lat: 34.4226, lon: 74.6477 },
];

interface HeroProps {
  variety: string;
  setVariety: (v: string) => void;
  rootType: string;
  setRootType: (r: string) => void;
  growthStage: string;
  setGrowthStage: (s: string) => void;
  rainWarning: boolean;
  setRainWarning: (rw: boolean) => void;
  location: OrchardLocation;
  weatherData: WeatherData | null;
  weatherLoading: boolean;
  weatherError: string | null;
  gpsLoading: boolean;
  onSelectDistrict: (districtName: string) => void;
  onRequestGps: () => void;
}

const VARIETIES = [
  { id: 'Gala / Super Chief', label: '🌟 Gala / Super Chief' },
  { id: 'Red Delicious', label: '🍎 Red Delicious' },
  { id: 'Royal Delicious', label: '👑 Royal Delicious' },
  { id: 'Golden Delicious', label: '🍏 Golden Delicious' },
  { id: 'Fuji', label: '❄️ Fuji' },
  { id: 'Ambri', label: '🌸 Ambri (Kashmiri)' },
  { id: 'Granny Smith', label: '🍏 Granny Smith' },
];

const ROOT_TYPES = [
  { id: 'M9 (High-Density Dwarf)', label: '🌿 M9 (High-Density Dwarf)' },
  { id: 'MM106 (Semi-Dwarf)', label: '🪴 MM106 (Semi-Dwarf)' },
  { id: 'M26 (Semi-Dwarf)', label: '🎋 M26 (Semi-Dwarf)' },
  { id: 'MM111 (Vigorous Clonal)', label: '🌲 MM111 (Vigorous Clonal)' },
  { id: 'Seedling (Standard Vigorous)', label: '🌳 Seedling (Standard Vigorous)' },
];

const STAGES = [
  { id: 'Green Tip', label: '🌿 Green Tip' },
  { id: 'Pink Bud', label: '🌸 Pink Bud' },
  { id: 'Full Bloom', label: '🐝 Full Bloom (Bee Safe)' },
  { id: 'Petal Fall', label: '🍂 Petal Fall' },
  { id: 'Fruit Growth', label: '🍎 Fruit Growth' },
];

export const Hero: React.FC<HeroProps> = ({
  variety,
  setVariety,
  rootType,
  setRootType,
  growthStage,
  setGrowthStage,
  rainWarning,
  setRainWarning,
  location,
  weatherData,
  weatherLoading,
  weatherError,
  gpsLoading,
  onSelectDistrict,
  onRequestGps,
}) => {
  const { t } = useLanguage();

  const today = weatherData?.forecast_days?.[0];
  const isRainRisk = Boolean(weatherData?.rain_within_12_hours || (today && today.status === 'no_spray'));
  const weatherIcon = today?.icon || (isRainRisk ? '🌧️' : '⛅');
  const tempDisplay = today ? `${Math.round(today.temp_max)}°C` : '--°C';
  const summaryDisplay = weatherLoading
    ? 'Querying live forecast…'
    : weatherError
    ? 'Weather service unavailable'
    : today
    ? `${today.temp_min}°–${today.temp_max}°C · Wind ${today.wind_max_kmh ?? today.wind_speed ?? '--'} km/h`
    : 'Select district or use GPS';

  const alertMessage = weatherLoading
    ? 'Checking 12-hour spray safety window…'
    : weatherError
    ? weatherError
    : weatherData?.week_summary || today?.skuast_directive || 'Check spray safety window before spraying.';

  const matchedDistrictValue = KASHMIR_DISTRICT_OPTIONS.some((d) => d.name === location.district)
    ? location.district
    : 'Shopian';

  return (
    <section className="hero">
      <div className="shell hero-grid">
        <div>
          <div className="eyebrow">{t('hero_eyebrow', '🌾 Intelligent Orchard Pathology')}</div>
          <h1>
            Spot apple disease early.<br />
            <span>Protect Kashmir’s harvest.</span>
          </h1>
          <p className="hero-copy">{t('hero_copy')}</p>

          {/* Orchard Profile Card */}
          <div className="orchard-profile-card">
            <div className="orchard-profile-header">
              <div className="orchard-profile-title">
                <span className="orchard-profile-badge">
                  {t('crop_profile_badge', '🌳 Orchard Crop Profile')}
                </span>
              </div>
              <span className="orchard-active-summary">
                {variety} · {rootType.split(' ')[0]}
              </span>
            </div>

            {/* Variety Selector */}
            <div style={{ marginTop: '10px' }}>
              <div className="profile-label-row">
                <label>{t('variety_label', 'Apple Variety')}</label>
              </div>
              <div className="profile-pills-wrap">
                {VARIETIES.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    className={`variety-btn ${variety === v.id ? 'active' : ''}`}
                    onClick={() => setVariety(v.id)}
                  >
                    {v.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Rootstock Selector */}
            <div style={{ marginTop: '14px' }}>
              <div className="profile-label-row">
                <label>{t('root_label', 'Rootstock / Root Type')}</label>
              </div>
              <div className="profile-pills-wrap">
                {ROOT_TYPES.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    className={`root-btn ${rootType === r.id ? 'active' : ''}`}
                    onClick={() => setRootType(r.id)}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Growth Stage Selector */}
            <div style={{ marginTop: '14px' }}>
              <div className="profile-label-row">
                <label>{t('stage_label', 'Current Growth Stage')}</label>
              </div>
              <div className="stage-select-wrap">
                {STAGES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={`stage-btn ${growthStage === s.id ? 'active' : ''}`}
                    onClick={() => setGrowthStage(s.id)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Rain Warning Toggle */}
            <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px dashed var(--line)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12.5px', fontWeight: 700, cursor: 'pointer', color: 'var(--deep)' }}>
                <input
                  type="checkbox"
                  checked={rainWarning}
                  onChange={(e) => setRainWarning(e.target.checked)}
                />
                🌧️ Rain forecast within next 12 hours (postpones systemic sprays)
              </label>
            </div>
          </div>
        </div>

        {/* Live Location & Weather Panel */}
        <aside className="panel weather" aria-label="Live Orchard Location and Weather">
          <div className="weather-top">
            <div>
              <div className="eyebrow">{t('weather_eyebrow', '🌦️ Live Orchard Microclimate')}</div>
              <h3 id="weatherLocation">
                {gpsLoading ? 'Detecting GPS location…' : location.displayName}
              </h3>
              {location.isGps && (
                <div style={{ fontSize: '11px', color: 'var(--primary)', fontWeight: 700, marginTop: '2px' }}>
                  📍 GPS: {location.lat.toFixed(4)}°N, {location.lon.toFixed(4)}°E
                </div>
              )}
            </div>
            <div className="weather-icon" id="weatherIcon">{weatherIcon}</div>
          </div>

          <div className="weather-temp-row">
            <strong id="weatherTemp">{tempDisplay}</strong>
            <span className="weather-summary" id="weatherSummary">{summaryDisplay}</span>
          </div>

          <div className={`weather-alert ${isRainRisk || weatherError ? 'warn' : 'safe'}`} id="weatherAlert">
            <span>{weatherLoading ? '⌛' : isRainRisk || weatherError ? '⚠️' : '✅'}</span>
            <span id="weatherAlertText">{alertMessage}</span>
          </div>

          <div className="weather-actions">
            <button
              type="button"
              className={`btn ghost ${location.isGps ? 'active' : ''}`}
              id="locateBtn"
              onClick={onRequestGps}
              disabled={gpsLoading}
              style={{ padding: '6px 12px', fontSize: '12px' }}
            >
              {gpsLoading ? 'Locating…' : '⌖ Use GPS'}
            </button>

            <select
              id="districtSelect"
              className="input-select"
              aria-label="Select Kashmir District"
              value={matchedDistrictValue}
              onChange={(e) => onSelectDistrict(e.target.value)}
            >
              {KASHMIR_DISTRICT_OPTIONS.map((d) => (
                <option key={d.name} value={d.name}>
                  {d.label}
                </option>
              ))}
            </select>

            <small id="weatherUpdated" style={{ color: 'var(--muted)', fontSize: '11px' }}>
              {weatherData?.updated_at ? `Updated ${weatherData.updated_at.split(' ')[1] || weatherData.updated_at}` : 'Live sync'}
            </small>
          </div>
        </aside>
      </div>
    </section>
  );
};
