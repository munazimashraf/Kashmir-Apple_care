import React, { useState } from 'react';

interface TankCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CHEMICALS = [
  { name: 'Mancozeb 75 WP (Indofil M-45)', ratePer100L: 300, unit: 'g' },
  { name: 'Captan 50 WP (Captaf)', ratePer100L: 300, unit: 'g' },
  { name: 'Difenoconazole 25 EC (Score)', ratePer100L: 30, unit: 'ml' },
  { name: 'Dodine 65 WP (Syllit)', ratePer100L: 60, unit: 'g' },
  { name: 'HMO Tree Spray Oil (2%)', ratePer100L: 2000, unit: 'ml' },
  { name: 'Metiram 55% + Pyraclostrobin 5% WG (Cabrio Top)', ratePer100L: 100, unit: 'g' },
  { name: 'Wettable Sulphur 80 WP', ratePer100L: 250, unit: 'g' },
  { name: 'Copper Oxychloride 50 WP', ratePer100L: 300, unit: 'g' },
  { name: 'Foliar Calcium Chloride', ratePer100L: 300, unit: 'g' },
  { name: 'Solubor / Boron 20%', ratePer100L: 100, unit: 'g' },
  { name: 'Post-Harvest Urea (5%)', ratePer100L: 5000, unit: 'g' },
];

export const TankCalculatorModal: React.FC<TankCalculatorModalProps> = ({ isOpen, onClose }) => {
  const [selectedChemical, setSelectedChemical] = useState(CHEMICALS[0].name);
  const [tankLiters, setTankLiters] = useState<number>(100);

  if (!isOpen) return null;

  const chem = CHEMICALS.find((c) => c.name === selectedChemical) || CHEMICALS[0];
  const requiredAmount = (chem.ratePer100L * tankLiters) / 100;

  const formatAmount = (amt: number, unit: string) => {
    if (unit === 'g' && amt >= 1000) {
      return `${(amt / 1000).toFixed(2)} kg`;
    }
    if (unit === 'ml' && amt >= 1000) {
      return `${(amt / 1000).toFixed(2)} Litres`;
    }
    return `${Math.round(amt)} ${unit}`;
  };

  return (
    <div
      className="modal-overlay"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.6)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 9999,
        padding: '16px',
      }}
      onClick={onClose}
    >
      <div
        className="modal-card"
        style={{
          maxWidth: '540px',
          width: '100%',
          background: '#fff',
          padding: '24px',
          borderRadius: '20px',
          position: 'relative',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="drawer-close-btn"
          onClick={onClose}
          style={{ float: 'right', fontSize: '18px', cursor: 'pointer', background: 'none', border: 'none' }}
        >
          ✕
        </button>

        <div className="eyebrow">⚖️ Precise Chemical Dosage Engine</div>
        <h3 style={{ fontSize: '20px', fontWeight: 850, color: 'var(--deep)', margin: '4px 0 14px' }}>
          SKUAST-K Tank Dilution Calculator
        </h3>
        <p style={{ fontSize: '12.5px', color: 'var(--muted)', marginBottom: '16px' }}>
          Calibrate precise chemical and foliar fertilizer quantities for knapsack, tractor, or orchard stationary power sprayers.
        </p>

        {/* Chemical Select */}
        <div style={{ marginBottom: '14px' }}>
          <label style={{ fontSize: '12px', fontWeight: 750, color: 'var(--ink)', display: 'block', marginBottom: '4px' }}>
            Select Product / Formulation
          </label>
          <select
            value={selectedChemical}
            onChange={(e) => setSelectedChemical(e.target.value)}
            className="store-size-select"
            style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid var(--line)' }}
          >
            {CHEMICALS.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name} (Std: {c.ratePer100L}{c.unit} / 100L)
              </option>
            ))}
          </select>
        </div>

        {/* Tank Preset Buttons */}
        <div style={{ marginBottom: '16px' }}>
          <label style={{ fontSize: '12px', fontWeight: 750, color: 'var(--ink)', display: 'block', marginBottom: '6px' }}>
            Orchard Spray Tank Volume (Liters)
          </label>
          <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '8px' }}>
            {[16, 100, 200, 500, 1000].map((lit) => (
              <button
                key={lit}
                type="button"
                className={`orchard-btn ${tankLiters === lit ? 'active' : ''}`}
                onClick={() => setTankLiters(lit)}
                style={{ padding: '6px 12px', fontSize: '12px' }}
              >
                {lit === 16 ? '🎒 16L Knapsack' : lit === 1000 ? '🚜 1000L Tractor' : `${lit} Litres`}
              </button>
            ))}
          </div>

          <input
            type="number"
            min="1"
            max="10000"
            value={tankLiters}
            onChange={(e) => setTankLiters(Math.max(1, parseInt(e.target.value, 10) || 1))}
            className="store-search-input"
            style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--line)' }}
          />
        </div>

        {/* Result Card */}
        <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '14px', padding: '16px', textAlign: 'center', marginBottom: '14px' }}>
          <div style={{ fontSize: '11px', fontWeight: 750, color: '#166534', textTransform: 'uppercase' }}>
            EXACT QUANTITY TO ADD TO {tankLiters} LITERS OF WATER
          </div>
          <div style={{ fontSize: '28px', fontWeight: 850, color: '#047857', margin: '4px 0' }}>
            {formatAmount(requiredAmount, chem.unit)}
          </div>
          <div style={{ fontSize: '12px', color: '#166534' }}>
            Standard SKUAST-K Concentration: <b>{chem.ratePer100L} {chem.unit} per 100 Litres</b>
          </div>
        </div>

        <div style={{ fontSize: '11.5px', color: 'var(--muted)', background: '#f8fafc', padding: '10px', borderRadius: '8px' }}>
          💡 <b>Proper Mixing Order:</b> Fill spray tank 50% with clean water → add pre-slurried powder/chemical → agitate continuously → top up to {tankLiters}L.
        </div>
      </div>
    </div>
  );
};
