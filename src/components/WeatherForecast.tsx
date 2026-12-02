import React, { useState, useEffect, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { fetchDistrictWeather, reverseGeocodeGPS } from '../services/api';
import { ForecastDay, WeatherData } from '../types';

const DISTRICTS = [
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

const DEFAULT_DAYS: ForecastDay[] = [
  {
    date: 'Today',
    status: 'optimal',
    temp_max: 22,
    temp_min: 9,
    rain_prob: 10,
    wind_speed: 6,
    condition: 'Sunny / Clear',
    best_hours: '07:00 AM - 11:30 AM',
    skuast_directive: 'Optimal Spray Window. Zero wash-off risk; ideal for contact fungicides.',
  },
  {
    date: 'Tomorrow',
    status: 'optimal',
    temp_max: 21,
    temp_min: 10,
    rain_prob: 15,
    wind_speed: 7,
    condition: 'Partly Cloudy',
    best_hours: '06:30 AM - 10:30 AM',
    skuast_directive: 'Safe for systemic and protective spray applications.',
  },
  {
    date: 'Day 3',
    status: 'marginal',
    temp_max: 18,
    temp_min: 8,
    rain_prob: 45,
    wind_speed: 14,
    condition: 'Overcast / Breezy',
    best_hours: '06:00 AM - 08:30 AM',
    skuast_directive: 'Marginal Window. Spray only with rain-fast stickers or systemic fungicides.',
  },
  {
    date: 'Day 4',
    status: 'no_spray',
    temp_max: 15,
    temp_min: 7,
    rain_prob: 85,
    wind_speed: 22,
    condition: 'Heavy Rain Forecast',
    best_hours: 'No Safe Hours',
    skuast_directive: 'DO NOT SPRAY. Severe wash-off and high ascospore release risk.',
  },
  {
    date: 'Day 5',
    status: 'no_spray',
    temp_max: 14,
    temp_min: 6,
    rain_prob: 75,
    wind_speed: 18,
    condition: 'Showers / High Humidity',
    best_hours: 'No Safe Hours',
    skuast_directive: 'DO NOT SPRAY. Mills scab infection period actively triggered.',
  },
  {
    date: 'Day 6',
    status: 'optimal',
    temp_max: 19,
    temp_min: 8,
    rain_prob: 15,
    wind_speed: 8,
    condition: 'Clear Sky / Drier Air',
    best_hours: '07:00 AM - 12:00 PM',
    skuast_directive: 'Post-rain curative spray window open (Dodine or Difenoconazole recommended).',
  },
  {
    date: 'Day 7',
    status: 'optimal',
    temp_max: 20,
    temp_min: 9,
    rain_prob: 10,
    wind_speed: 5,
    condition: 'Sunny',
    best_hours: '07:00 AM - 11:30 AM',
    skuast_directive: 'Optimal foliar spray conditions.',
  },
];

export const WeatherForecast: React.FC = () => {
  const { t } = useLanguage();
  const [district, setDistrict] = useState('Shopian');
  const [viewMode, setViewMode] = useState<'cards' | 'bars'>('cards');
  const [days, setDays] = useState<ForecastDay[]>(DEFAULT_DAYS);
  const [loading, setLoading] = useState(false);
  const [selectedDay, setSelectedDay] = useState<ForecastDay | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);

  const loadWeather = async (dist: string) => {
    setLoading(true);
    try {
      const data: WeatherData = await fetchDistrictWeather(dist);
      if (data && data.forecast_days && data.forecast_days.length > 0) {
        setDays(data.forecast_days);
      } else {
        setDays(DEFAULT_DAYS);
      }
    } catch (err) {
      console.warn('Using local Kashmir weather fallback:', err);
      setDays(DEFAULT_DAYS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWeather(district);
  }, [district]);

  const handleGps = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await reverseGeocodeGPS(pos.coords.latitude, pos.coords.longitude);
          if (res && res.district) {
            setDistrict(res.district);
          } else {
            setDistrict('Shopian');
          }
        } catch (_) {
          setDistrict('Shopian');
        }
      },
      () => {
        alert('Could not acquire GPS position. Defaulting to Shopian.');
      }
    );
  };

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -280 : 280,
        behavior: 'smooth',
      });
    }
  };

  const getStatusBadge = (status: string) => {
    if (status === 'optimal') {
      return <span className="status-pill optimal">🟢 Optimal</span>;
    }
    if (status === 'marginal') {
      return <span className="status-pill marginal">🟡 Marginal</span>;
    }
    return <span className="status-pill no_spray">🔴 No Spray</span>;
  };

  return (
    <section className="forecast-section shell" id="sprayForecastSection">
      <div className="forecast-panel">
        <div className="forecast-top">
          <div className="forecast-top-left">
            <div className="eyebrow">{t('forecast_eyebrow', '🌦️ Agro-Meteorology & Microclimate')}</div>
            <h2>{t('forecast_title', '7-Day Forecast')}</h2>
            <p id="forecastSubhead">
              {t('forecast_subhead', 'Daily wash-off risk, wind drift hazards, and optimal spraying hours across Kashmir apple belts.')}
            </p>
          </div>

          <div className="forecast-top-right">
            <span className="week-summary-pill">
              <span>{loading ? '⌛' : '🛡️'}</span>
              <span>
                {loading
                  ? t('forecast_loading', 'Loading 7-day spray feasibility…')
                  : `${district} · ${days.filter((d) => d.status === 'optimal').length} Safe Days This Week`}
              </span>
            </span>

            {/* View Switch */}
            <div className="forecast-view-switch" role="group">
              <button
                type="button"
                className={`forecast-view-btn ${viewMode === 'cards' ? 'active' : ''}`}
                onClick={() => setViewMode('cards')}
              >
                <span>🎴</span> <span>{t('forecast_view_cards', 'Cards Bar')}</span>
              </button>
              <button
                type="button"
                className={`forecast-view-btn ${viewMode === 'bars' ? 'active' : ''}`}
                onClick={() => setViewMode('bars')}
              >
                <span>📊</span> <span>{t('forecast_view_bars', 'Bar Rows')}</span>
              </button>
            </div>

            {/* District Select */}
            <select
              className="input-select"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              aria-label="Select Apple District"
            >
              {DISTRICTS.map((d) => (
                <option key={d.name} value={d.name}>
                  {d.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="btn ghost"
              onClick={handleGps}
              style={{ padding: '7px 12px', fontSize: '12px' }}
              title="Locate via GPS"
            >
              ⌖ GPS
            </button>

            <div className="forecast-nav-btns">
              <button
                type="button"
                className="forecast-scroll-btn"
                onClick={() => scroll('left')}
                title="Scroll Left"
              >
                ‹
              </button>
              <button
                type="button"
                className="forecast-scroll-btn"
                onClick={() => scroll('right')}
                title="Scroll Right"
              >
                ›
              </button>
            </div>
          </div>
        </div>

        <div className="forecast-bar-hint">
          <span>↔️ <b>Horizontal Bar View:</b> Swipe across 7 days or use arrows</span>
          <span className="forecast-bar-hint-sub">Tap any day for spray window & infection details</span>
        </div>

        {/* Forecast Strip Wrap */}
        <div className="forecast-strip-wrap">
          {viewMode === 'cards' ? (
            <div className="forecast-grid" ref={scrollRef}>
              {days.map((d, idx) => (
                <div
                  key={idx}
                  className={`day-card status-${d.status}`}
                  onClick={() => setSelectedDay(d)}
                >
                  <div className="day-header">
                    <span className="day-title">{d.date}</span>
                  </div>

                  {getStatusBadge(d.status)}

                  <div className="day-weather-visual">
                    <span className="day-icon">
                      {d.status === 'optimal' ? '☀️' : d.status === 'marginal' ? '⛅' : '🌧️'}
                    </span>
                    <div className="day-temps">
                      <div className="day-temp-high">{d.temp_max}°C</div>
                      <div className="day-temp-low">{d.temp_min}°C</div>
                    </div>
                  </div>

                  <div style={{ fontSize: '11.5px', color: 'var(--muted)', marginBottom: '10px', fontWeight: 600 }}>
                    {d.condition}
                  </div>

                  <div className="metric-row">
                    <span>💧 Rain</span>
                    <span className="metric-val">{d.rain_prob}%</span>
                  </div>
                  <div className="metric-row">
                    <span>💨 Wind</span>
                    <span className="metric-val">{d.wind_speed} km/h</span>
                  </div>

                  <div style={{ fontSize: '11px', color: '#047857', fontWeight: 700, marginTop: '8px', marginBottom: '4px' }}>
                    ⏰ {d.best_hours}
                  </div>

                  <div style={{ fontSize: '10.5px', color: 'var(--muted)', lineHeight: '1.4' }}>
                    {d.skuast_directive}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="forecast-bars-container">
              {days.map((d, idx) => (
                <div
                  key={idx}
                  className={`forecast-row-bar ${d.status}`}
                  onClick={() => setSelectedDay(d)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    background: '#fff',
                    marginBottom: '8px',
                    border: '1px solid var(--line)',
                    cursor: 'pointer',
                  }}
                >
                  <div style={{ width: '120px' }}>
                    <b style={{ fontSize: '13px' }}>{d.date}</b>
                    <div style={{ fontSize: '11px', color: 'var(--muted)' }}>{d.condition}</div>
                  </div>

                  <div style={{ width: '100px', fontSize: '13px', fontWeight: 750 }}>
                    {d.temp_max}° / {d.temp_min}°C
                  </div>

                  <div style={{ width: '140px', fontSize: '11.5px' }}>
                    Rain: <b>{d.rain_prob}%</b> · Wind: <b>{d.wind_speed} km/h</b>
                  </div>

                  <div style={{ flex: 1, padding: '0 16px', fontSize: '11.5px', color: '#065f46' }}>
                    ⏰ {d.best_hours} — {d.skuast_directive}
                  </div>

                  <div>{getStatusBadge(d.status)}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Day Detail Modal */}
      {selectedDay && (
        <div
          className="modal-overlay"
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 9999,
            padding: '20px',
          }}
          onClick={() => setSelectedDay(null)}
        >
          <div
            className="modal-card detail-modal-card"
            style={{ maxWidth: '560px', width: '100%', padding: '26px', background: '#fff', borderRadius: '18px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="modal-close-btn"
              onClick={() => setSelectedDay(null)}
              style={{ float: 'right', fontSize: '16px', cursor: 'pointer' }}
            >
              ✕
            </button>
            <div className="eyebrow">Agro-Meteorological Detailed Report</div>
            <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'var(--deep)', margin: '4px 0 12px' }}>
              {selectedDay.date} — {district}
            </h3>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
              {getStatusBadge(selectedDay.status)}
              <span style={{ fontSize: '14px', fontWeight: 750 }}>{selectedDay.condition}</span>
            </div>

            <div style={{ background: 'var(--bg)', padding: '14px', borderRadius: '12px', fontSize: '12.5px', marginBottom: '14px', lineHeight: '1.6' }}>
              <div>🌡️ <b>Temperature:</b> {selectedDay.temp_max}°C Max / {selectedDay.temp_min}°C Min</div>
              <div>🌧️ <b>Wash-Off Risk (Rain Probability):</b> {selectedDay.rain_prob}%</div>
              <div>💨 <b>Wind Velocity & Spray Drift:</b> {selectedDay.wind_speed} km/h</div>
              <div>⏰ <b>Optimal Spraying Hours:</b> {selectedDay.best_hours}</div>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <b style={{ fontSize: '13px', color: 'var(--deep)' }}>Orchard Spray Directive:</b>
              <p style={{ fontSize: '12.5px', color: 'var(--ink)', marginTop: '4px' }}>
                {selectedDay.skuast_directive}
              </p>
            </div>

            <div style={{ borderTop: '1px solid var(--line)', paddingTop: '12px', fontSize: '11px', color: 'var(--muted)' }}>
              Note: Foliar sprays require at least 3 to 4 hours of rain-free drying time unless formulated with rain-fast organosilicone surfactant.
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
