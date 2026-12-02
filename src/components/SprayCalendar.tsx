import React, { useState, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { fetchSprayCalendar } from '../services/api';
import { SprayCalendarStage } from '../types';

interface SprayCalendarProps {
  isOpen: boolean;
  onToggle: () => void;
  onOpenTankCalc: () => void;
  onOpenDealers: () => void;
  onOpenExperts: () => void;
}

const DEFAULT_STAGES: SprayCalendarStage[] = [
  {
    id: 'delayed_dormant',
    stage_number: 1,
    stage_name: 'Delayed Dormant',
    kashmiri_name: 'Khamosh Marhalah (سست مرحلہ)',
    timing: 'Late February – Early March',
    tree_phenology: 'Buds swelling, silvery bud tips showing green tint under bud scales.',
    target_pests: ['San Jose Scale', 'European Red Mite Eggs', 'Overwintering Aphids'],
    products: [
      {
        product: 'Tree Spray Oil / Horticulture Mineral Oil (HMO 2%)',
        common_brands: 'Mak All Season, Servo Orchard, HP HMO',
        dosage_per_100l: '2.0 Litres / 100L water',
        dosage_per_1000l: '20.0 Litres / 1,000L water',
        dosage_per_16l: '320 ml / 16L knapsack',
        purpose: 'Suffocation of overwintering armored scale insects & mite eggs',
        mixing_instructions: 'Pre-mix HMO with 5L water thoroughly until milky emulsion forms before filling tank.',
      },
    ],
    fertilizers: [
      {
        name: 'Soil Applied Zinc Sulphate & Borax',
        dosage_per_100l: 'N/A (Soil application)',
        purpose: 'Overcome winter nutrient depletion; stimulate uniform spring bud break',
      },
    ],
    cultural_sanitation: [
      'Scrape loose bark from tree trunks using a blunt scraper to destroy hiding scale nymphs.',
      'Paint trunk cuts with Bordeaux paste (1:1:10 copper sulphate:lime:water).',
    ],
    precautions: [
      'Do not spray HMO if temperature drops below freezing (0°C) within 48 hours.',
      'Ensure 100% bark drenching coverage from ground level to apical branches.',
    ],
  },
  {
    id: 'green_tip',
    stage_number: 2,
    stage_name: 'Green Tip',
    kashmiri_name: 'Sabz Nok (سبز نوک)',
    timing: 'Late March – Early April',
    tree_phenology: 'Fruit buds cracked open showing 1–2 mm green tissue.',
    target_pests: ['Primary Apple Scab (Venturia)', 'Early Alternaria'],
    products: [
      {
        product: 'Mancozeb 75 WP',
        common_brands: 'Indofil M-45, Dithane M-45, UPL Saaf',
        dosage_per_100l: '300 g / 100L water',
        dosage_per_1000l: '3.0 kg / 1,000L water',
        dosage_per_16l: '48 g / 16L knapsack',
        purpose: 'Protective multi-site contact barrier against ascospore germination',
        mixing_instructions: 'Slurry powder in bucket first. Do not combine with mineral oils.',
      },
      {
        product: 'Captan 50 WP',
        common_brands: 'Captaf, Dhanustan, Kohicap',
        dosage_per_100l: '300 g / 100L water',
        dosage_per_1000l: '3.0 kg / 1,000L water',
        dosage_per_16l: '48 g / 16L knapsack',
        purpose: 'Contact preventative fungicide; safe for fruit finish',
        mixing_instructions: 'Compatible with standard micro-nutrients.',
      },
    ],
    fertilizers: [
      {
        name: 'Urea (Foliar Grade)',
        dosage_per_100l: '500 g / 100L water',
        purpose: 'Quick nitrogen kick for rapid foliage expansion',
      },
    ],
    cultural_sanitation: [
      'Disk or cultivate orchard floor to bury overwintered scab leaves.',
      'Keep tree basins clean and weed-free.',
    ],
    precautions: [
      'Fungicide must dry completely before rainfall occurs.',
      'Avoid spraying during high wind velocity (>15 km/h).',
    ],
  },
  {
    id: 'pink_bud',
    stage_number: 3,
    stage_name: 'Pink Bud',
    kashmiri_name: 'Gulabi Kali (گلابی کلی)',
    timing: 'Mid to Late April',
    tree_phenology: 'Flower cluster buds separated showing pink petals; blossom unopened.',
    target_pests: ['Apple Scab', 'Powdery Mildew', 'Blossom Blight'],
    products: [
      {
        product: 'Difenoconazole 25 EC',
        common_brands: 'Score, Rubigan, Difeno 25',
        dosage_per_100l: '30 ml / 100L water',
        dosage_per_1000l: '300 ml / 1,000L water',
        dosage_per_16l: '5 ml / 16L knapsack',
        purpose: 'Systemic curative & protective triazole fungicide',
        mixing_instructions: 'Provides 72-hour kickback after rain infection event.',
      },
      {
        product: 'Penconazole 10 EC',
        common_brands: 'Topas 10 EC',
        dosage_per_100l: '50 ml / 100L water',
        dosage_per_1000l: '500 ml / 1,000L water',
        dosage_per_16l: '8 ml / 16L knapsack',
        purpose: 'Targeted control of Powdery Mildew and Scab',
      },
    ],
    fertilizers: [
      {
        name: 'Solubor / Boron 20%',
        dosage_per_100l: '100 g / 100L water',
        purpose: 'Crucial for pollen viability, flower fertilization, and fruit set',
      },
    ],
    cultural_sanitation: [
      'Prune off powdery mildew silver shoots and burn immediately.',
    ],
    precautions: [
      'Apply BEFORE flower blossoms open to protect upcoming bee activity.',
    ],
  },
  {
    id: 'full_bloom',
    stage_number: 4,
    stage_name: 'Full Bloom (Bee Safe Window)',
    kashmiri_name: 'Phool Marhalah / Gul (پھول مرحلہ)',
    timing: 'Late April – Early May',
    tree_phenology: '80–100% apple flowers open; intense honeybee and pollinator foraging.',
    target_pests: ['Strict Pollinator Protection Window'],
    products: [
      {
        product: 'NO CHEMICAL INSECTICIDE OR FUNGICIDE',
        common_brands: 'Pollinator Shield Protocol',
        dosage_per_100l: 'N/A',
        purpose: 'Safeguard honeybee colonies essential for commercial pollination & fruit set',
      },
    ],
    fertilizers: [],
    cultural_sanitation: [
      'Place 2 to 3 healthy Apis mellifera bee hives per acre for high-density orchards.',
      'Maintain fresh water sources in shallow containers for foraging bees.',
    ],
    precautions: [
      'CRITICAL: Any insecticide application during bloom causes catastrophic bee colony collapse.',
    ],
  },
  {
    id: 'petal_fall',
    stage_number: 5,
    stage_name: 'Petal Fall (75% Petal Drop)',
    kashmiri_name: 'Pattian Girna (پتیاں گرنا)',
    timing: 'Early to Mid May',
    tree_phenology: '75% petals shed; small fruitlets visible.',
    target_pests: ['Apple Scab', 'Alternaria', 'Aphids', 'Fruitlet Thrips'],
    products: [
      {
        product: 'Dodine 65 WP',
        common_brands: 'Syllit 65 WP',
        dosage_per_100l: '60 g / 100L water',
        dosage_per_1000l: '600 g / 1,000L water',
        dosage_per_16l: '10 g / 16L knapsack',
        purpose: 'Potent translaminar fungicide with eradicant scab action',
      },
      {
        product: 'Zineb 68% + Hexaconazole 4% WP',
        common_brands: 'Avatar, Sanjeevani',
        dosage_per_100l: '100 g / 100L water',
        dosage_per_1000l: '1.0 kg / 1,000L water',
        dosage_per_16l: '16 g / 16L knapsack',
        purpose: 'Broad spectrum Scab and leaf blotch coverage',
      },
    ],
    fertilizers: [
      {
        name: 'Zinc Sulphate (Foliar Grade) 0.5%',
        dosage_per_100l: '300 g / 100L water',
        purpose: 'Boosts auxin synthesis and prevents "little leaf" rosette formation',
      },
    ],
    cultural_sanitation: [
      'Ensure high-density trellis posts are upright and lateral support wires tensioned.',
    ],
    precautions: [
      'Confirm bees have vacated the block before commencing spray.',
    ],
  },
  {
    id: 'fruit_growth_1',
    stage_number: 6,
    stage_name: 'Fruit Development I (Walnut Size)',
    kashmiri_name: 'Gird Phalayee - Awal (پھل کی بڑھوتری - ۱)',
    timing: 'Late May – June',
    tree_phenology: 'Fruits growing from hazelnut to walnut size; rapid cell division.',
    target_pests: ['Secondary Scab', 'Alternaria Blotch', 'Red Spider Mite'],
    products: [
      {
        product: 'Metiram 55% + Pyraclostrobin 5% WG',
        common_brands: 'Cabrio Top',
        dosage_per_100l: '100 g / 100L water',
        dosage_per_1000l: '1.0 kg / 1,000L water',
        dosage_per_16l: '16 g / 16L knapsack',
        purpose: 'Strobilurin class translaminar fungicide offering leaf greening effect',
      },
      {
        product: 'Fenazaquin 10 EC',
        common_brands: 'Magister',
        dosage_per_100l: '100 ml / 100L water',
        dosage_per_1000l: '1.0 Litre / 1,000L water',
        dosage_per_16l: '16 ml / 16L knapsack',
        purpose: 'Knockdown control of European Red Mite & Two-Spotted Spider Mite',
      },
    ],
    fertilizers: [
      {
        name: 'Calcium Chloride (Foliar Grade)',
        dosage_per_100l: '300 g / 100L water',
        purpose: 'Prevents bitter pit and cork spot disorders; strengthens cell wall',
      },
    ],
    cultural_sanitation: [
      'Perform fruitlet thinning in high-density Gala/Fuji to 1–2 fruits per cluster.',
    ],
    precautions: [
      'Do not apply acaricides during extreme mid-day summer heat (>32°C).',
    ],
  },
  {
    id: 'fruit_growth_2',
    stage_number: 7,
    stage_name: 'Fruit Development II (Coloration)',
    kashmiri_name: 'Gird Phalayee - Doum (پھل کی بڑھوتری - ۲)',
    timing: 'July – August',
    tree_phenology: 'Fruit color change; maturation and sugar accumulation.',
    target_pests: ['Sooty Blotch', 'Flyspeck', 'Pre-harvest Scab'],
    products: [
      {
        product: 'Kresoxim-methyl 44.3 SC',
        common_brands: 'Ergon, Stroby',
        dosage_per_100l: '50 ml / 100L water',
        dosage_per_1000l: '500 ml / 1,000L water',
        dosage_per_16l: '8 ml / 16L knapsack',
        purpose: 'Excellent fruit skin safety and late season fruit spot protection',
      },
      {
        product: 'Mancozeb 75 WP',
        common_brands: 'Indofil M-45',
        dosage_per_100l: '300 g / 100L water',
        dosage_per_1000l: '3.0 kg / 1,000L water',
        dosage_per_16l: '48 g / 16L knapsack',
        purpose: 'Economical barrier spray before autumn moisture arrives',
      },
    ],
    fertilizers: [
      {
        name: 'Potassium Nitrate (13:00:45) or 00:00:50 SOP',
        dosage_per_100l: '500 g / 100L water',
        purpose: 'Improves royal fruit color, Brix sugar content, and export crispness',
      },
    ],
    cultural_sanitation: [
      'Deploy hail nets or check hail net tension ahead of sudden summer thunderstorms.',
    ],
    precautions: [
      'Observe pre-harvest interval (PHI) of at least 15 to 21 days before picking.',
    ],
  },
  {
    id: 'post_harvest',
    stage_number: 8,
    stage_name: 'Post-Harvest / Pre-Leaf Fall',
    kashmiri_name: 'Fasal Bardasht Baad (فصل براڈشت بعد)',
    timing: 'October – November',
    tree_phenology: 'Harvest completed; leaves beginning natural senescence.',
    target_pests: ['Overwintering Scab Inoculum', 'Canker Pathogens'],
    products: [
      {
        product: 'Copper Oxychloride 50 WP (COC)',
        common_brands: 'Blitox 50, Fytolan, Blue Copper',
        dosage_per_100l: '300 g / 100L water',
        dosage_per_1000l: '3.0 kg / 1,000L water',
        dosage_per_16l: '48 g / 16L knapsack',
        purpose: 'Bactericidal and fungicidal sanitation against bacterial blight and canker',
      },
      {
        product: 'Urea (5% Orchard Floor Wash)',
        common_brands: 'IFFCO Agricultural Urea',
        dosage_per_100l: '5.0 kg / 100L water',
        dosage_per_1000l: '50.0 kg / 1,000L water',
        dosage_per_16l: '800 g / 16L knapsack',
        purpose: 'Rapid chemical breakdown of scab-bearing leaves on orchard floor',
      },
    ],
    fertilizers: [
      {
        name: 'Zinc Sulphate + Urea Foliar Drench',
        dosage_per_100l: '1.0 kg / 100L water',
        purpose: 'Nutrient reserve storage in wood buds for vigorous next-spring emergence',
      },
    ],
    cultural_sanitation: [
      'Collect and destroy cankered and mummified fruits left hanging on branches.',
      'Paint cut surfaces larger than 2cm diameter with copper oxychloride paste.',
    ],
    precautions: [
      'Apply urea spray when 10–20% natural leaf fall has commenced.',
    ],
  },
];

export const SprayCalendar: React.FC<SprayCalendarProps> = ({
  isOpen,
  onToggle,
  onOpenTankCalc,
  onOpenDealers,
  onOpenExperts,
}) => {
  const { t } = useLanguage();
  const [stages, setStages] = useState<SprayCalendarStage[]>(DEFAULT_STAGES);
  const [activeStageIndex, setActiveStageIndex] = useState(1); // Default to Green Tip (index 1)

  useEffect(() => {
    fetchSprayCalendar()
      .then((data) => {
        if (data && data.length > 0) setStages(data);
      })
      .catch((err) => {
        console.warn('Using local spray calendar fallback:', err);
      });
  }, []);

  const activeStage = stages[activeStageIndex] || stages[0];

  const handleCollapse = () => {
    if (isOpen) {
      onToggle();
      setTimeout(() => {
        document.getElementById('sprayCalendarSection')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 40);
    }
  };

  return (
    <section className="calendar-section shell" id="sprayCalendarSection">
      <div className="calendar-panel" style={{ padding: isOpen ? '30px 32px' : '22px 28px', position: 'relative' }}>
        {isOpen && (
          <button
            type="button"
            onClick={handleCollapse}
            title="Close Spray Calendar"
            aria-label="Close Spray Calendar"
            style={{
              position: 'absolute',
              top: '20px',
              right: '20px',
              width: '36px',
              height: '36px',
              borderRadius: '99px',
              background: '#ecfdf5',
              border: '1px solid #a7f3d0',
              color: 'var(--deep)',
              display: 'grid',
              placeItems: 'center',
              fontSize: '15px',
              fontWeight: 800,
              cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(6,78,59,0.08)',
            }}
          >
            ▲
          </button>
        )}

        {/* Header (Always visible; acts as accordion toggle) */}
        <div
          className="calendar-header"
          style={{
            marginBottom: isOpen ? '24px' : '0',
            paddingRight: isOpen ? '48px' : undefined,
            alignItems: 'center',
            cursor: isOpen ? 'default' : 'pointer',
          }}
          onClick={() => {
            if (!isOpen) onToggle();
          }}
        >
          <div>
            <div className="eyebrow">{t('calendar_eyebrow', '📅 Phenological Integrated Pest Management')}</div>
            <h2>{t('calendar_title', 'Annual Apple Spray Calendar (2024–2026)')}</h2>
            <p>
              {t(
                'calendar_subhead',
                '8-stage phenological spray guide, commercial brand alternatives, knapsack vs power-tanker dosages, cultural sanitation, and tank compatibility.'
              )}
            </p>
          </div>

          <div
            className="calendar-actions"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className={isOpen ? 'btn ghost' : 'btn primary'}
              onClick={onToggle}
              aria-expanded={isOpen}
              style={{ padding: '9px 16px', fontSize: '13px', fontWeight: 750 }}
            >
              {isOpen ? '▲ Hide Spray Calendar' : '📅 Open Spray Calendar ▾'}
            </button>

            {isOpen && (
              <>
                <button
                  type="button"
                  className="btn secondary"
                  onClick={onOpenTankCalc}
                  title="Tank Calculator"
                >
                  ⚖️ {t('drawer_tank_btn', 'Tank Calculator')}
                </button>
                <button
                  type="button"
                  className="btn secondary"
                  onClick={onOpenDealers}
                  title="Nearest Dealers"
                >
                  🏪 {t('drawer_dealers_btn', 'Nearest Dealers')}
                </button>
                <button
                  type="button"
                  className="btn secondary"
                  onClick={onOpenExperts}
                  title="Talk to Expert"
                >
                  📞 {t('drawer_expert_btn', 'Talk to Expert')}
                </button>
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() => window.print()}
                  title="Print Calendar"
                >
                  🖨️ {t('btn_print_stage', 'Print Stage')}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Collapsible Spray Calendar Body */}
        {isOpen && (
          <div style={{ marginTop: '20px' }}>
            {/* 8-Stage Timeline Navigation */}
            <div className="stage-timeline-nav" role="tablist">
              {stages.map((stg, idx) => (
                <button
                  key={stg.id || idx}
                  type="button"
                  role="tab"
                  aria-selected={activeStageIndex === idx}
                  className={`timeline-stage-btn ${activeStageIndex === idx ? 'active' : ''}`}
                  onClick={() => setActiveStageIndex(idx)}
                >
                  <div className="timeline-stage-num">Stage 0{stg.stage_number}</div>
                  <div className="timeline-stage-name">{stg.stage_name.split('(')[0].trim()}</div>
                  <div className="timeline-stage-timing">{stg.timing}</div>
                </button>
              ))}
            </div>

            {/* Active Stage Hero Banner */}
            <div className="stage-hero-banner">
              <div className="stage-hero-title" style={{ flex: '1 1 360px' }}>
                <div style={{ fontSize: '11px', fontWeight: 800, color: 'var(--primary)', letterSpacing: '0.08em', marginBottom: '4px' }}>
                  STAGE 0{activeStage.stage_number} OF 08 · RECOMMENDED TIMING: {activeStage.timing}
                </div>
                <h3>{activeStage.stage_name}</h3>
                <div className="stage-hero-kashmiri">{activeStage.kashmiri_name}</div>
                <p className="stage-hero-desc">
                  <b>Tree Phenology:</b> {activeStage.tree_phenology}
                </p>
                <div className="target-pests-wrap">
                  {activeStage.target_pests?.map((pest, idx) => (
                    <span key={idx} className="pest-pill">
                      🎯 {pest}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Chemical Formulations */}
            <div style={{ marginBottom: '24px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                <h4 style={{ fontSize: '15px', fontWeight: 800, color: 'var(--deep)', margin: 0 }}>
                  🧴 Recommended Fungicides, Acaricides & Mineral Formulations
                </h4>
                <span style={{ fontSize: '11.5px', fontWeight: 650, color: 'var(--muted)', background: '#f8fafc', padding: '4px 10px', borderRadius: '6px', border: '1px solid var(--line)' }}>
                  Exact Tank Dosages: 100L · 1,000L Power Sprayer · 16L Knapsack
                </span>
              </div>

              <div className="calendar-products-grid">
                {activeStage.products?.map((p, idx) => (
                  <div key={idx} className="cal-prod-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '4px' }}>
                      <div className="cal-prod-name">{p.product}</div>
                      {p.common_brands && (
                        <span style={{ fontSize: '10.5px', background: '#eff6ff', color: '#1d4ed8', padding: '2px 8px', borderRadius: '6px', fontWeight: 700, whiteSpace: 'nowrap' }}>
                          {p.common_brands.split(',')[0]}
                        </span>
                      )}
                    </div>

                    <div className="cal-prod-brands">{p.purpose}</div>

                    <div className="dosage-badges-row">
                      <div>
                        <div className="dosage-col-label">PER 100L</div>
                        <div className="dosage-col-val">{p.dosage_per_100l}</div>
                      </div>
                      <div>
                        <div className="dosage-col-label">PER 1,000L TANK</div>
                        <div className="dosage-col-val">{p.dosage_per_1000l || '10x Rate'}</div>
                      </div>
                      <div>
                        <div className="dosage-col-label">16L KNAPSACK</div>
                        <div className="dosage-col-val">{p.dosage_per_16l || 'Calculated'}</div>
                      </div>
                    </div>

                    {p.mixing_instructions && (
                      <div className="cal-prod-purpose" style={{ background: '#ecfdf5', color: '#065f46', padding: '8px 10px', borderRadius: '8px' }}>
                        💧 <b>Mixing Tip:</b> {p.mixing_instructions}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Foliar Fertilizers & Micronutrients */}
            {activeStage.fertilizers && activeStage.fertilizers.length > 0 && (
              <div style={{ marginBottom: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                  <h4 style={{ fontSize: '15px', fontWeight: 800, color: '#047857', margin: 0 }}>
                    🌱 Stage-Specific Foliar Fertilizers & Micronutrients
                  </h4>
                  <span style={{ fontSize: '11.5px', fontWeight: 650, color: '#065f46', background: '#ecfdf5', padding: '4px 10px', borderRadius: '6px', border: '1px solid #a7f3d0' }}>
                    Essential Orchard Nutrition Window · Exact Tank Mixing Rates
                  </span>
                </div>

                <div className="calendar-products-grid">
                  {activeStage.fertilizers.map((f, idx) => (
                    <div key={idx} className="cal-prod-card" style={{ borderLeft: '3px solid #047857' }}>
                      <div className="cal-prod-name" style={{ color: '#065f46' }}>{f.name}</div>
                      <div className="cal-prod-brands">{f.purpose}</div>
                      <div style={{ fontSize: '11.5px', background: '#ecfdf5', padding: '8px 10px', borderRadius: '8px', color: '#047857', fontWeight: 750, marginTop: 'auto' }}>
                        Rate: {f.dosage_per_100l}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Cultural Sanitation & Precautions */}
            <div className="stage-bottom-grid">
              <div className="cultural-card">
                <h4>🌿 Cultural Sanitation & Orchard Hygiene</h4>
                <ul className="cultural-list">
                  {activeStage.cultural_sanitation?.map((c, idx) => <li key={idx}>{c}</li>)}
                </ul>
              </div>
              <div className="precautions-card">
                <h4>⚠️ Critical Stage Precautions & Pollinator Directives</h4>
                <ul className="precautions-list">
                  {activeStage.precautions?.map((p, idx) => <li key={idx}>{p}</li>)}
                </ul>
              </div>
            </div>

            {/* Bottom Upper-Arrow Collapse Bar */}
            <div style={{ marginTop: '22px', paddingTop: '16px', borderTop: '1px dashed var(--line)', display: 'flex', justifyContent: 'center' }}>
              <button
                type="button"
                className="btn ghost"
                onClick={handleCollapse}
                style={{ padding: '8px 20px', fontSize: '13px', fontWeight: 750, borderRadius: '99px' }}
              >
                ▲ Close Spray Calendar
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
