import React, { useState, useRef } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { ForecastDay, OrchardLocation, WeatherData } from '../types';
import { KASHMIR_DISTRICT_OPTIONS } from './Hero';

interface WeatherForecastProps {
  location: OrchardLocation;
  weatherData: WeatherData | null;
  loading: boolean;
  error: string | null;
  gpsLoading: boolean;
  onSelectDistrict: (districtName: string) => void;
  onRequestGps: () => void;
}

export const WeatherForecast: React.FC<WeatherForecastProps> = ({
  location,
  weatherData,
  loading,
  error,
  gpsLoading,
  onSelectDistrict,
  onRequestGps,
}) => {
  const { t } = useLanguage();
  const [viewMode, setViewMode] = useState<'cards' | 'bars'>('cards');
  const [selectedDay, setSelectedDay] = useState<ForecastDay | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  const days = weatherData?.forecast_days || [];

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -280 : 280,
        behavior: 'smooth',
      });
    }
  };

  const getStatusBadge = (status: string, label?: string) => {
    if (status === 'optimal') {
      return <span className="status-pill optimal">🟢 {label || 'Optimal'}</span>;
    }
    if (status === 'marginal') {
      return <span className="status-pill marginal">🟡 {label || 'Marginal'}</span>;
    }
    return <span className="status-pill no_spray">🔴 {label || 'No Spray'}</span>;
  };

  const getRainProb = (d: ForecastDay) => d.rain_prob_pct ?? d.rain_prob ?? 0;
  const getWindSpeed = (d: ForecastDay) => d.wind_max_kmh ?? d.wind_speed ?? 0;

  const matchedDistrictValue = KASHMIR_DISTRICT_OPTIONS.some((d) => d.name === location.district)
    ? location.district
    : 'Shopian';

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
              <span>{loading ? '⌛' : error ? '⚠️' : '🛡️'}</span>
              <span>
                {loading
                  ? t('forecast_loading', 'Loading 7-day forecast…')
                  : error
                  ? 'Weather service offline'
                  : `${location.displayName} · ${days.filter((d) => d.status === 'optimal').length} Safe Days This Week`}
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
              value={matchedDistrictValue}
              onChange={(e) => onSelectDistrict(e.target.value)}
              aria-label="Select Apple District"
            >
              {KASHMIR_DISTRICT_OPTIONS.map((d) => (
                <option key={d.name} value={d.name}>
                  {d.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              className="btn ghost"
              onClick={onRequestGps}
              disabled={gpsLoading}
              style={{ padding: '7px 12px', fontSize: '12px' }}
              title="Locate via GPS"
            >
              {gpsLoading ? 'Locating…' : '⌖ GPS'}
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
          {loading && days.length === 0 ? (
            <div style={{ padding: '28px', textAlign: 'center', color: 'var(--muted)', fontSize: '13px' }}>
              Fetching live meteorological forecast for {location.displayName}…
            </div>
          ) : error && days.length === 0 ? (
            <div style={{ padding: '24px', textAlign: 'center', color: 'var(--danger)', fontSize: '13px', background: '#fef2f2', borderRadius: '12px', border: '1px solid #fecaca' }}>
              ⚠️ Unable to load live forecast: {error}
            </div>
          ) : viewMode === 'cards' ? (
            <div className="forecast-grid" ref={scrollRef}>
              {days.map((d, idx) => (
                <div
                  key={idx}
                  className={`day-card status-${d.status}`}
                  onClick={() => setSelectedDay(d)}
                >
                  <div className="day-header">
                    <span className="day-title">{d.day_name || d.date}</span>
                    <span className="day-date">{d.day_name ? d.date : ''}</span>
                  </div>

                  {getStatusBadge(d.status, d.status_label)}

                  <div className="day-weather-visual">
                    <span className="day-icon">
                      {d.icon || (d.status === 'optimal' ? '☀️' : d.status === 'marginal' ? '⛅' : '🌧️')}
                    </span>
                    <div className="day-temps">
                      <div className="day-temp-high">{d.temp_max}°C</div>
                      <div className="day-temp-low">{d.temp_min}°C</div>
                    </div>
                  </div>

                  {d.condition && (
                    <div style={{ fontSize: '11.5px', color: 'var(--muted)', marginBottom: '10px', fontWeight: 600 }}>
                      {d.condition}
                    </div>
                  )}

                  <div className="metric-row">
                    <span>💧 Rain</span>
                    <span className="metric-val">{getRainProb(d)}%</span>
                  </div>
                  <div className="metric-row">
                    <span>💨 Wind</span>
                    <span className="metric-val">{getWindSpeed(d)} km/h</span>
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
                  className={`forecast-row-bar status-${d.status}`}
                  onClick={() => setSelectedDay(d)}
                >
                  <div style={{ width: '120px' }}>
                    <b style={{ fontSize: '13px' }}>{d.day_name ? `${d.day_name} (${d.date})` : d.date}</b>
                    {d.condition && <div style={{ fontSize: '11px', color: 'var(--muted)' }}>{d.condition}</div>}
                  </div>

                  <div style={{ width: '100px', fontSize: '13px', fontWeight: 750 }}>
                    {d.temp_max}° / {d.temp_min}°C
                  </div>

                  <div style={{ width: '150px', fontSize: '11.5px' }}>
                    Rain: <b>{getRainProb(d)}%</b> · Wind: <b>{getWindSpeed(d)} km/h</b>
                  </div>

                  <div style={{ flex: 1, padding: '0 16px', fontSize: '11.5px', color: '#065f46' }}>
                    ⏰ {d.best_hours} — {d.skuast_directive}
                  </div>

                  <div>{getStatusBadge(d.status, d.status_label)}</div>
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
              {selectedDay.day_name ? `${selectedDay.day_name}, ${selectedDay.date}` : selectedDay.date} — {location.displayName}
            </h3>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
              {getStatusBadge(selectedDay.status, selectedDay.status_label)}
              {selectedDay.condition && <span style={{ fontSize: '14px', fontWeight: 750 }}>{selectedDay.condition}</span>}
            </div>

            <div style={{ background: 'var(--bg)', padding: '14px', borderRadius: '12px', fontSize: '12.5px', marginBottom: '14px', lineHeight: '1.6' }}>
              <div>🌡️ <b>Temperature:</b> {selectedDay.temp_max}°C Max / {selectedDay.temp_min}°C Min</div>
              <div>🌧️ <b>Wash-Off Risk (Rain Probability):</b> {getRainProb(selectedDay)}%</div>
              <div>💨 <b>Wind Velocity & Spray Drift:</b> {getWindSpeed(selectedDay)} km/h</div>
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
