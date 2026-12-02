import React from 'react';
import { useLanguage } from '../context/LanguageContext';

interface HeroProps {
  variety: string;
  setVariety: (v: string) => void;
  rootType: string;
  setRootType: (r: string) => void;
  growthStage: string;
  setGrowthStage: (s: string) => void;
  rainWarning: boolean;
  setRainWarning: (rw: boolean) => void;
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
}) => {
  const { t } = useLanguage();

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

        {/* Right side AI Trust cards */}
        <div className="hero-aside">
          <div className="hero-stat-card">
            <span className="hero-stat-badge">🎯 98.6% Accuracy</span>
            <h4>Tri-Model Deep Neural Ensemble</h4>
            <p>
              VGG-19 + VGG-16 + ResNet-50 soft-voting with Botanical PlantVillage & Kashmir indigenous orchard datasets.
            </p>
          </div>

          <div className="hero-stat-card">
            <span className="hero-stat-badge advisory">🌿 Kashmir Orchard Advisory</span>
            <h4>Integrated Pest Management 2024–2026</h4>
            <p>
              Chemical dosages calibrated per 100L, 1,000L tank and 16L knapsack sprayer.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
