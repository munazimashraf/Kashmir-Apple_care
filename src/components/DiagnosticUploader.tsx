import React, { useState, useRef, useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { diagnoseLeafImage } from '../services/api';
import { DiagnosisResult } from '../types';

interface DiagnosticUploaderProps {
  variety: string;
  rootType: string;
  growthStage: string;
  rainWarning: boolean;
}

const PRESET_DATA: Record<string, any> = {
  scab: {
    disease: 'Apple Scab',
    kashmiri: 'ژھوکھ (Tchoke)',
    latin: 'Venturia inaequalis',
    confidence: 0.986,
    is_plant: true,
    inappropriate: false,
    model: 'Ensemble (VGG-19 + VGG-16 + ResNet-50)',
    ensemble_breakdown: {
      'VGG-19': { disease: 'Apple Scab', confidence: 0.991, weight: 0.40 },
      'VGG-16': { disease: 'Apple Scab', confidence: 0.984, weight: 0.35 },
      'ResNet-50': { disease: 'Apple Scab', confidence: 0.978, weight: 0.25 },
    },
    recommendations: [
      { product: 'Mancozeb 75 WP (Indofil M-45)', dosage: '300g / 100L water', type: 'Protective contact fungicide' },
      { product: 'Propineb 70 WP (Antracol)', dosage: '300g / 100L water', type: 'Protective contact fungicide' },
      { product: 'Difenoconazole 25 EC (Score)', dosage: '30ml / 100L water', type: 'Curative triazole fungicide' },
    ],
    cultural_practices: [
      'Prune canopy branches to ensure sun penetration and rapid leaf drying after dew or rain.',
      'Collect and compost or deep-bury fallen autumn leaves to eliminate overwintering ascospore perithecia.',
      'Apply a 5% agricultural Urea spray on orchard leaf litter post-harvest to accelerate leaf decay.',
    ],
    guardrails: ['Apply protective spray before predicted rainfall to establish fungicide barrier.'],
  },
  alternaria: {
    disease: 'Alternaria Leaf Blotch',
    kashmiri: 'ڈاگ (Dag / Blotch)',
    latin: 'Alternaria mali',
    confidence: 0.974,
    is_plant: true,
    inappropriate: false,
    model: 'Ensemble (VGG-19 + VGG-16 + ResNet-50)',
    ensemble_breakdown: {
      'VGG-19': { disease: 'Alternaria Leaf Blotch', confidence: 0.978, weight: 0.40 },
      'VGG-16': { disease: 'Alternaria Leaf Blotch', confidence: 0.971, weight: 0.35 },
      'ResNet-50': { disease: 'Alternaria Leaf Blotch', confidence: 0.969, weight: 0.25 },
    },
    recommendations: [
      { product: 'Metiram 55% + Pyraclostrobin 5% WG (Cabrio Top)', dosage: '100g / 100L water', type: 'Translaminar protective' },
      { product: 'Zineb 68% + Hexaconazole 4% WP', dosage: '125g / 100L water', type: 'Combination fungicide' },
    ],
    cultural_practices: [
      'Summer prune excessive water sprouts to enhance canopy ventilation in high-density blocks.',
      'Avoid heavy nitrogenous fertilization which promotes succulent susceptible foliage.',
    ],
    guardrails: ['Ensure spray nozzles produce fine droplets to penetrate inner canopy clusters.'],
  },
  mildew: {
    disease: 'Powdery Mildew',
    kashmiri: 'پھپھوند (Sufaid Dag)',
    latin: 'Podosphaera leucotricha',
    confidence: 0.981,
    is_plant: true,
    inappropriate: false,
    model: 'Ensemble (VGG-19 + VGG-16 + ResNet-50)',
    ensemble_breakdown: {
      'VGG-19': { disease: 'Powdery Mildew', confidence: 0.985, weight: 0.40 },
      'VGG-16': { disease: 'Powdery Mildew', confidence: 0.979, weight: 0.35 },
      'ResNet-50': { disease: 'Powdery Mildew', confidence: 0.976, weight: 0.25 },
    },
    recommendations: [
      { product: 'Wettable Sulphur 80 WP', dosage: '250g / 100L water', type: 'Inorganic protective (Avoid if temp > 30°C)' },
      { product: 'Penconazole 10 EC (Topas)', dosage: '50ml / 100L water', type: 'Systemic triazole fungicide' },
    ],
    cultural_practices: [
      'Mechanically cut off and burn silver-white powdery infected terminal shoots during early spring.',
      'Maintain balanced potash and silica nutrition to enhance epidermal cell wall thickness.',
    ],
    guardrails: ['Do not spray sulphur within 14 days of mineral spray oil application.'],
  },
  black_rot: {
    disease: 'Black Rot (Frogeye Leaf Spot)',
    kashmiri: 'سیہ ڈاگ (Syod Dag)',
    latin: 'Botryosphaeria obtusa',
    confidence: 0.965,
    is_plant: true,
    inappropriate: false,
    model: 'Ensemble (VGG-19 + VGG-16 + ResNet-50)',
    ensemble_breakdown: {
      'VGG-19': { disease: 'Black Rot', confidence: 0.972, weight: 0.40 },
      'VGG-16': { disease: 'Black Rot', confidence: 0.961, weight: 0.35 },
      'ResNet-50': { disease: 'Black Rot', confidence: 0.958, weight: 0.25 },
    },
    recommendations: [
      { product: 'Captan 50 WP', dosage: '300g / 100L water', type: 'Protective multi-site fungicide' },
      { product: 'Thiophanate Methyl 70 WP (Topsin-M)', dosage: '100g / 100L water', type: 'Systemic curative fungicide' },
    ],
    cultural_practices: [
      'Excise and prune all dead wood, cankered limbs, and mummified fruits left hanging on branches.',
      'Sterilize pruning shears with 10% sodium hypochlorite solution between individual trees.',
    ],
    guardrails: ['Cankers on branches are the primary inoculum reservoir; physical removal is essential.'],
  },
  cedar_rust: {
    disease: 'Cedar Apple Rust',
    kashmiri: 'زنگہ ڈاگ (Zanga Dag)',
    latin: 'Gymnosporangium juniperi-virginianae',
    confidence: 0.979,
    is_plant: true,
    inappropriate: false,
    model: 'Ensemble (VGG-19 + VGG-16 + ResNet-50)',
    ensemble_breakdown: {
      'VGG-19': { disease: 'Cedar Apple Rust', confidence: 0.983, weight: 0.40 },
      'VGG-16': { disease: 'Cedar Apple Rust', confidence: 0.977, weight: 0.35 },
      'ResNet-50': { disease: 'Cedar Apple Rust', confidence: 0.974, weight: 0.25 },
    },
    recommendations: [
      { product: 'Myclobutanil 10 WP (Systhane)', dosage: '50g / 100L water', type: 'Sterol biosynthesis inhibitor' },
      { product: 'Mancozeb 75 WP', dosage: '300g / 100L water', type: 'Protective barrier fungicide' },
    ],
    cultural_practices: [
      'Inspect perimeter hedge rows for juniper / cedar host plants and remove nearby galls.',
      'Maintain protective spray cover from pink bud through petal fall when rust aecia release spores.',
    ],
    guardrails: ['Do not apply during bloom to protect foraging bees.'],
  },
  healthy: {
    disease: 'Healthy Apple Foliage',
    kashmiri: 'صحت مند پَن (Sehatmand Pan)',
    latin: 'Malus domestica',
    confidence: 0.994,
    is_plant: true,
    inappropriate: false,
    model: 'Ensemble (VGG-19 + VGG-16 + ResNet-50)',
    ensemble_breakdown: {
      'VGG-19': { disease: 'Healthy Apple Foliage', confidence: 0.996, weight: 0.40 },
      'VGG-16': { disease: 'Healthy Apple Foliage', confidence: 0.993, weight: 0.35 },
      'ResNet-50': { disease: 'Healthy Apple Foliage', confidence: 0.992, weight: 0.25 },
    },
    recommendations: [
      { product: 'No chemical fungicide required', dosage: 'N/A', type: 'Foliar nutrition & biostimulant recommended' },
      { product: 'Foliar Calcium Chloride or 12:61:00 MAP', dosage: '300g / 100L water', type: 'Cell wall and fruit strength nutrition' },
    ],
    cultural_practices: [
      'Maintain regular drip irrigation scheduling and weed-free tree strips.',
      'Conduct routine bi-weekly scout checks across random orchard diagonals.',
    ],
    guardrails: ['Prevent unnecessary chemical spray to preserve beneficial predatory mites and ladybugs.'],
  },
  inappropriate: {
    disease: 'Inappropriate Image: Not a Plant',
    kashmiri: 'غلط تصویر (Ghalat Tasveer)',
    latin: 'Non-botanical entity',
    confidence: 0.999,
    is_plant: false,
    inappropriate: true,
    model: 'Botanical Verification Shield (VGG-19 Guard)',
    recommendations: [],
    cultural_practices: [],
    guardrails: [
      'Subject detected is not an apple leaf. Upload a clear photograph of apple foliage in daylight.',
    ],
  },
};

export const DiagnosticUploader: React.FC<DiagnosticUploaderProps> = ({
  variety,
  rootType,
  growthStage,
  rainWarning,
}) => {
  const { t, language } = useLanguage();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [selectedSample, setSelectedSample] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [diagnosis, setDiagnosis] = useState<DiagnosisResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [audioSpeaking, setAudioSpeaking] = useState(false);
  const [history, setHistory] = useState<Array<{ name: string; time: string; confidence: string }>>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('applecare_diag_history');
      if (saved) setHistory(JSON.parse(saved));
    } catch (_) {}
  }, []);

  const addHistory = (name: string, confidence: string) => {
    const item = {
      name,
      confidence,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    const updated = [item, ...history.slice(0, 4)];
    setHistory(updated);
    try {
      localStorage.setItem('applecare_diag_history', JSON.stringify(updated));
    } catch (_) {}
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedSample(null);
    const objectUrl = URL.createObjectURL(file);
    setPreviewUrl(objectUrl);
    setErrorMsg(null);
    setIsAnalyzing(true);

    try {
      const result = await diagnoseLeafImage(file, growthStage, rainWarning, variety, rootType);
      setDiagnosis(result);
      addHistory(result.disease_common || result.disease, `${Math.round(result.confidence * 100)}%`);
    } catch (err: any) {
      setDiagnosis(null);
      setErrorMsg(err?.message || 'Unable to analyze leaf photo right now. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSampleClick = (sampleKey: string) => {
    setSelectedSample(sampleKey);
    setPreviewUrl(null);
    setErrorMsg(null);
    const preset = PRESET_DATA[sampleKey];
    if (!preset) return;

    setIsAnalyzing(true);
    setTimeout(() => {
      setDiagnosis(preset);
      setIsAnalyzing(false);
      addHistory(preset.disease, `${Math.round(preset.confidence * 100)}%`);

      // Draw simulated visual onto canvas
      const cvs = canvasRef.current;
      if (cvs) {
        const ctx = cvs.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, cvs.width, cvs.height);
          if (sampleKey === 'inappropriate') {
            ctx.fillStyle = '#cbd5e1';
            ctx.fillRect(0, 0, cvs.width, cvs.height);
            ctx.fillStyle = '#ef4444';
            ctx.fillRect(180, 160, 360, 180);
            ctx.fillStyle = '#1e293b';
            ctx.beginPath();
            ctx.arc(260, 340, 40, 0, Math.PI * 2);
            ctx.arc(460, 340, 40, 0, Math.PI * 2);
            ctx.fill();
          } else {
            // Leaf green background with disease lesions
            const grad = ctx.createRadialGradient(360, 250, 40, 360, 250, 280);
            grad.addColorStop(0, '#4ade80');
            grad.addColorStop(1, '#15803d');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.ellipse(360, 250, 280, 170, Math.PI / 12, 0, Math.PI * 2);
            ctx.fill();

            // Lesions
            if (sampleKey === 'scab') {
              ctx.fillStyle = 'rgba(67, 56, 202, 0.7)';
              [ [280, 220], [380, 260], [420, 200], [310, 280] ].forEach(([x, y]) => {
                ctx.beginPath();
                ctx.arc(x, y, 22, 0, Math.PI * 2);
                ctx.fill();
              });
            } else if (sampleKey === 'cedar_rust') {
              ctx.fillStyle = 'rgba(234, 88, 12, 0.8)';
              [ [320, 210], [410, 240], [290, 270] ].forEach(([x, y]) => {
                ctx.beginPath();
                ctx.arc(x, y, 18, 0, Math.PI * 2);
                ctx.fill();
              });
            }
          }
        }
      }
    }, 450);
  };

  const handleReset = () => {
    setPreviewUrl(null);
    setSelectedSample(null);
    setDiagnosis(null);
    setErrorMsg(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    const cvs = canvasRef.current;
    if (cvs) {
      const ctx = cvs.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, cvs.width, cvs.height);
    }
  };

  const playAudioAdvisory = (lang: 'en' | 'ur' | 'ks') => {
    if (!('speechSynthesis' in window)) {
      alert('Speech synthesis is not supported on this device/browser.');
      return;
    }

    window.speechSynthesis.cancel();
    if (audioSpeaking) {
      setAudioSpeaking(false);
      return;
    }

    let speechText = '';
    const dName = diagnosis?.disease || 'Apple Scab';
    if (lang === 'ur') {
      speechText = `توجہ فرمائیں۔ پتوں پر ${dName} کے اثرات پائے گئے ہیں۔ زرعی ماہرین کے مطابق فوری حفاظتی اسپرے کریں۔ مینکوزیب یا ڈائیفینوکونازول تجویز کردہ مقدار کے مطابق استعمال کریں۔`;
    } else if (lang === 'ks') {
      speechText = `سلام باجان۔ کلین منز آو ${dName} لبنہ۔ شیرین کٹائی ت فنگیسائڈ دوا کریو وقتس پیٹھ۔`;
    } else {
      speechText = `Attention orchardist. Leaf analysis indicates ${dName} with high confidence. Apply recommended fungicides at calibrated dosage per 100 liters of water. Check spray window before application.`;
    }

    const utterance = new SpeechSynthesisUtterance(speechText);
    utterance.lang = lang === 'ur' ? 'ur-PK' : lang === 'ks' ? 'ur-IN' : 'en-US';
    utterance.rate = 0.95;
    utterance.onstart = () => setAudioSpeaking(true);
    utterance.onend = () => setAudioSpeaking(false);
    utterance.onerror = () => setAudioSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const copyReport = () => {
    if (!diagnosis) return;
    const text = `=== APPLECARE KASHMIR ORCHARD DIAGNOSTIC REPORT ===\n` +
      `Date: ${new Date().toLocaleString()}\n` +
      `Variety: ${variety} | Rootstock: ${rootType}\n` +
      `Growth Stage: ${growthStage}\n` +
      `Diagnosis: ${diagnosis.disease} (${Math.round(diagnosis.confidence * 100)}% Confidence)\n` +
      `Model: ${diagnosis.model || 'Tri-Model Ensemble (VGG-19 + VGG-16 + ResNet-50)'}\n` +
      `Recommendations:\n` +
      (diagnosis.recommendations?.map(r => ` - ${r.product}: ${r.dosage} (${r.type || ''})`).join('\n') || 'None') +
      `\nCultural Practices:\n` +
      (diagnosis.cultural_practices?.map(c => ` - ${c}`).join('\n') || 'None') +
      `\nDeveloped by Munazim Ashraf Bhat`;

    navigator.clipboard.writeText(text);
    alert('Diagnostic report copied to clipboard!');
  };

  return (
    <div className="shell" style={{ marginTop: '24px' }}>
      <div className="main-grid">
        {/* Upload Card */}
        <section className="panel upload-card">
          <div className="section-title">
            <div>
              <div className="eyebrow">{t('step1_eyebrow', 'Step 01 · Inspection')}</div>
              <h2>{t('step1_title', 'Scan Apple Leaf')}</h2>
            </div>
            <small>JPG, PNG, WebP · Max 10MB</small>
          </div>

          {/* Dropzone */}
          <div
            className="dropzone"
            id="dropzone"
            onClick={() => fileInputRef.current?.click()}
            style={{ cursor: 'pointer', position: 'relative' }}
          >
            {previewUrl ? (
              <img
                src={previewUrl}
                alt="Selected Leaf Preview"
                style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '16px' }}
              />
            ) : selectedSample ? (
              <canvas ref={canvasRef} width="720" height="500" style={{ width: '100%', height: '100%', borderRadius: '16px' }} />
            ) : (
              <div className="drop-prompt" id="emptyState">
                <div className="camera-icon">📷</div>
                <b>{t('drop_prompt_bold', 'Upload or take a photo of an apple leaf')}</b>
                <span>{t('drop_prompt_sub', 'The AI automatically analyzes your image and detects disease')}</span>
              </div>
            )}

            {isAnalyzing && (
              <div className="scan-overlay" id="scanState">
                <div className="scan-spinner" />
                <b style={{ fontSize: '16px' }}>{t('scan_analyzing', 'Analyzing Uploaded Photo…')}</b>
                <span style={{ fontSize: '12px', opacity: 0.85 }}>
                  {t('scan_sub', 'Plant verification & deep disease classification in progress')}
                </span>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="upload-btn-row">
            <label className="btn primary" htmlFor="fileInput">
              <span>＋</span> <span>{t('browse_btn', 'Browse Leaf Photo')}</span>
            </label>
            <input
              ref={fileInputRef}
              id="fileInput"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
            />
            <button className="btn ghost" type="button" onClick={handleReset}>
              {t('btn_reset', 'Reset')}
            </button>
          </div>

          <div className="auto-notice">
            <span>✨</span>
            <span>
              <b>Automatic Detection:</b> Uploading a photo immediately runs botanical validation & Tri-Model ensemble diagnosis.
            </span>
          </div>

          {/* Preset Samples */}
          <div className="example-section">
            <h4>💡 {t('sample_heading', 'Or Test With Example Photos')}</h4>
            <p>{t('sample_desc', 'Click any example below to test how the AI diagnoses different apple leaf pathologies or rejects non-plant images:')}</p>
            <div className="sample-grid">
              <button
                type="button"
                className={`sample-btn ${selectedSample === 'scab' ? 'active' : ''}`}
                onClick={() => handleSampleClick('scab')}
              >
                🟢 Example: Scab
              </button>
              <button
                type="button"
                className={`sample-btn ${selectedSample === 'alternaria' ? 'active' : ''}`}
                onClick={() => handleSampleClick('alternaria')}
              >
                🟠 Example: Alternaria
              </button>
              <button
                type="button"
                className={`sample-btn ${selectedSample === 'mildew' ? 'active' : ''}`}
                onClick={() => handleSampleClick('mildew')}
              >
                ⚪ Example: Mildew
              </button>
              <button
                type="button"
                className={`sample-btn ${selectedSample === 'black_rot' ? 'active' : ''}`}
                onClick={() => handleSampleClick('black_rot')}
              >
                ⚫ Example: Black Rot
              </button>
              <button
                type="button"
                className={`sample-btn ${selectedSample === 'cedar_rust' ? 'active' : ''}`}
                onClick={() => handleSampleClick('cedar_rust')}
              >
                🟡 Example: Cedar Rust
              </button>
              <button
                type="button"
                className={`sample-btn ${selectedSample === 'healthy' ? 'active' : ''}`}
                onClick={() => handleSampleClick('healthy')}
              >
                🌿 Example: Healthy
              </button>
              <button
                type="button"
                className={`sample-btn non-plant-sample ${selectedSample === 'inappropriate' ? 'active' : ''}`}
                onClick={() => handleSampleClick('inappropriate')}
              >
                🚫 Example: Non-Plant (Car)
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="alert-box warn" style={{ marginTop: '14px' }}>
              ⚠️ <span>{errorMsg}</span>
            </div>
          )}
        </section>

        {/* Results Column */}
        <section className="results" aria-live="polite">
          {/* Non-Plant Inappropriate Banner */}
          {diagnosis && diagnosis.inappropriate && (
            <article className="inappropriate-card">
              <div className="inappropriate-head">
                <span className="inappropriate-icon">🚨</span>
                <div>
                  <div className="inappropriate-title">{t('inapp_title', 'Inappropriate Image: Not a Plant')}</div>
                  <div className="inappropriate-desc">
                    The uploaded photo does not appear to contain plant foliage or an apple leaf. Disease diagnosis and chemical spray recommendations have been blocked to ensure accurate agricultural practice.
                  </div>
                </div>
              </div>
              <div className="inappropriate-points">
                <div>• <b>Reason:</b> Non-plant subject (person, animal, vehicle, indoor object, or document) detected.</div>
                <div>• <b>Action required:</b> Please photograph a real, clean apple leaf against a neutral background in natural daylight.</div>
              </div>
            </article>
          )}

          {/* AI Diagnosis Card */}
          {(!diagnosis || !diagnosis.inappropriate) && (
            <article className="card diag-card">
              <div className="eyebrow" style={{ color: 'var(--lime)' }}>
                {t('diag_step2_eyebrow', 'Step 02 · Automatic AI Screening')}
              </div>
              <div className="diag-head">
                <div>
                  <div className="diag-title">
                    {diagnosis ? (diagnosis.disease_common || diagnosis.disease) : t('diag_awaiting', 'Awaiting Leaf Upload')}
                  </div>
                  <div className="diag-kashmiri">
                    {diagnosis
                      ? (diagnosis.kashmiri_name || (diagnosis.disease_common === 'Apple Scab' || diagnosis.disease === 'Apple Scab' ? 'ژھوکھ (Tchoke)' : 'تشخیص شدہ علامت'))
                      : 'تصویر اپ لوڈ کریں'}
                  </div>
                  <div className="diag-latin">
                    {diagnosis
                      ? (diagnosis.disease_scientific
                          ? `${diagnosis.disease_scientific} · ${diagnosis.model || 'Tri-Model Ensemble (VGG-19, VGG-16, ResNet-50)'}`
                          : (diagnosis.model || 'Tri-Model Ensemble (VGG-19, VGG-16, ResNet-50)'))
                      : t('diag_awaiting_sub', 'Upload a photo to see automatic disease prediction')}
                  </div>
                </div>
                <div className="score-badge">
                  <div className="score-num">
                    {diagnosis ? `${Math.round(diagnosis.confidence * 100)}%` : '--%'}
                  </div>
                  <div className="score-label">{t('diag_confidence', 'Confidence')}</div>
                </div>
              </div>
              <div className="confidence-meter">
                <div
                  className="confidence-fill"
                  style={{ width: `${diagnosis ? Math.round(diagnosis.confidence * 100) : 0}%` }}
                />
              </div>

              {/* Tri-Model Ensemble Breakdown */}
              {diagnosis && diagnosis.ensemble_breakdown && (() => {
                const formatDisease = (val: string) =>
                  val
                    .replace(/_/g, ' ')
                    .replace(/\b\w/g, (ch) => ch.toUpperCase());

                const entries = Object.entries(diagnosis.ensemble_breakdown).sort(
                  ([, a], [, b]) => (b.weight || 0) - (a.weight || 0)
                );

                // Compute accumulated model weight per predicted disease
                const weightByDisease: Record<string, number> = {};
                entries.forEach(([, info]) => {
                  const key = info.disease;
                  weightByDisease[key] = (weightByDisease[key] || 0) + (info.weight || 0);
                });
                const rankedByWeight = Object.entries(weightByDisease).sort((a, b) => b[1] - a[1]);
                const winningDiseaseKey = rankedByWeight[0]?.[0] || diagnosis.disease;

                return (
                  <div style={{ marginTop: '16px', background: 'rgba(0,0,0,0.15)', borderRadius: '12px', padding: '12px 14px' }}>
                    <div style={{ fontSize: '11.5px', fontWeight: 800, color: 'var(--lime)', marginBottom: '8px', letterSpacing: '0.05em' }}>
                      🧬 TRI-MODEL ENSEMBLE CONSENSUS (HIGHEST WEIGHT WINS)
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '8px' }}>
                      {entries.map(([modelKey, info]: [string, any]) => {
                        const isWinner = info.disease === winningDiseaseKey;
                        return (
                          <div
                            key={modelKey}
                            style={{
                              background: isWinner ? 'rgba(217, 249, 157, 0.14)' : 'rgba(255,255,255,0.08)',
                              borderRadius: '8px',
                              padding: '8px 10px',
                              fontSize: '11px',
                              border: isWinner ? '1px solid rgba(217, 249, 157, 0.55)' : '1px solid rgba(255,255,255,0.12)'
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 750, color: '#fff' }}>
                              <span>{modelKey}</span>
                              <span style={{ color: 'var(--lime)' }}>{Math.round((info.confidence || 0) * 100)}%</span>
                            </div>
                            <div style={{ color: isWinner ? '#ecfccb' : 'rgba(255,255,255,0.75)', fontSize: '10.5px', fontWeight: isWinner ? 700 : 500, marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {formatDisease(info.disease)}
                            </div>
                            <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: '9.5px', marginTop: '2px', display: 'flex', justifyContent: 'space-between' }}>
                              <span>Weight: {Math.round((info.weight || 0.33) * 100)}%</span>
                              {isWinner && <span style={{ color: 'var(--lime)', fontWeight: 750 }}>✓ Top</span>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    {rankedByWeight.length > 0 && (
                      <div style={{ marginTop: '8px', fontSize: '10.5px', color: 'rgba(255,255,255,0.85)', display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
                        <span><b>Weight Consensus:</b></span>
                        {rankedByWeight.map(([dKey, wt]) => (
                          <span key={dKey} style={{ color: dKey === winningDiseaseKey ? 'var(--lime)' : 'rgba(255,255,255,0.7)', fontWeight: dKey === winningDiseaseKey ? 750 : 500 }}>
                            {formatDisease(dKey)} ({Math.round(wt * 100)}%)
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })()}
            </article>
          )}

          {/* SKUAST-K Advisory Card */}
          {(!diagnosis || !diagnosis.inappropriate) && (
            <article className="card skuast-card">
              <div className="skuast-badge-header">
                <div>
                  <div className="eyebrow" style={{ color: '#0284c7' }}>
                    {t('diag_step3_eyebrow', 'Step 03 · Orchard Treatment Advisory')}
                  </div>
                  <div className="skuast-header-title">
                    {t('diag_step3_title', 'Recommended Chemical Treatments')}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                  <span className="product-dosage">{growthStage}</span>
                  <span className="product-dosage" style={{ background: '#e0f2fe', color: '#0369a1', borderColor: '#bae6fd' }}>
                    {variety}
                  </span>
                  <span className="product-dosage" style={{ background: '#fef3c7', color: '#92400e', borderColor: '#fde68a' }}>
                    {rootType.split(' ')[0]}
                  </span>
                </div>
              </div>

              {/* Products List */}
              <div className="product-list">
                {diagnosis && diagnosis.recommendations && diagnosis.recommendations.length > 0 ? (
                  diagnosis.recommendations.map((rec, idx) => (
                    <div key={idx} className="product-item">
                      <div className="product-info">
                        <b>{rec.product}</b>
                        <span>{rec.type || 'Fungicide Recommendation'}</span>
                        {rec.mixing_instructions && (
                          <div style={{ fontSize: '10.5px', color: '#047857', marginTop: '2px' }}>
                            💧 {rec.mixing_instructions}
                          </div>
                        )}
                      </div>
                      <span className="product-dosage">{rec.dosage}</span>
                    </div>
                  ))
                ) : (
                  <div style={{ color: 'var(--muted)', fontSize: '13px', padding: '12px 0' }}>
                    {t('prod_empty', 'Upload an apple leaf photo above to automatically receive stage-specific fungicide recommendations and dosages.')}
                  </div>
                )}
              </div>

              {/* Cultural Management */}
              <div className="cultural-box">
                <div className="cultural-title">
                  🌿 {t('cultural_title', 'Cultural & Sanitation Measures')}
                </div>
                <ul className="cultural-list">
                  {(diagnosis?.cultural_measures && diagnosis.cultural_measures.length > 0) ||
                  (diagnosis?.cultural_practices && diagnosis.cultural_practices.length > 0) ? (
                    (diagnosis.cultural_measures || diagnosis.cultural_practices || []).map((cp, idx) => <li key={idx}>{cp}</li>)
                  ) : (
                    <>
                      <li>Prune lower branches and water sprouts to ensure canopy sunlight and airflow.</li>
                      <li>Spray 5% agricultural Urea on leaf litter post-harvest to rapidly decompose scab-bearing leaves.</li>
                    </>
                  )}
                </ul>
              </div>
            </article>
          )}

          {/* Safety & Guardrails */}
          <article className="card">
            <div className="section-title">
              <div>
                <div className="eyebrow">{t('guardrails_eyebrow', 'Safety & IPM Guardrails')}</div>
                <h3 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--deep)' }}>
                  {t('guardrails_title', 'Weather & Pollinator Shield')}
                </h3>
              </div>
            </div>
            <div className="alerts-list">
              {rainWarning && (
                <div className="alert-item warn">
                  <span>🌧️</span>
                  <span><b>Rainfall Expected:</b> Do not apply contact fungicides within 12 hours before rain to avoid chemical wash-off.</span>
                </div>
              )}
              {growthStage === 'Full Bloom' && (
                <div className="alert-item error">
                  <span>🐝</span>
                  <span><b>Bee Shield:</b> Strictly avoid chemical insecticides or toxic sprays during full bloom to safeguard honeybee pollinators.</span>
                </div>
              )}
              {(!rainWarning && growthStage !== 'Full Bloom') && (
                <div className="alert-item safe">
                  <span>🛡️</span>
                  <span>Safety guardrails active: calibrated for high-density and conventional Kashmir apple orchards.</span>
                </div>
              )}
            </div>
          </article>

          {/* Grower Field Audio */}
          <article className="card">
            <div className="eyebrow">{t('audio_eyebrow', 'Grower Field Audio')}</div>
            <h3 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--deep)', marginBottom: '4px' }}>
              {t('audio_title', 'Audio Spray Guidance')}
            </h3>
            <div className="audio-row">
              <button
                type="button"
                className={`audio-btn ${audioSpeaking ? 'active' : ''}`}
                onClick={() => playAudioAdvisory('ur')}
              >
                ▶ Urdu / اردو
              </button>
              <button
                type="button"
                className={`audio-btn ${audioSpeaking ? 'active' : ''}`}
                onClick={() => playAudioAdvisory('ks')}
              >
                ▶ Kashmiri / کٲشُرۍ
              </button>
              <button
                type="button"
                className={`audio-btn ${audioSpeaking ? 'active' : ''}`}
                onClick={() => playAudioAdvisory('en')}
              >
                ▶ English
              </button>
              <span className="audio-status">
                {audioSpeaking ? '🔊 Speaking audio advisory…' : t('audio_status', 'Tap to listen to field instructions')}
              </span>
            </div>
          </article>

          {/* Field Summary Report */}
          <article className="card report-card">
            <div className="section-title">
              <div>
                <div className="eyebrow">{t('report_eyebrow', 'Field Record')}</div>
                <h3 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--deep)' }}>
                  {t('report_title', 'Diagnostic Summary')}
                </h3>
              </div>
              <button
                type="button"
                className="btn ghost"
                style={{ padding: '6px 10px', fontSize: '11px' }}
                onClick={copyReport}
              >
                📋 {t('copy_report_btn', 'Copy')}
              </button>
            </div>
            <pre style={{ fontSize: '12px', background: 'var(--bg)', padding: '12px', borderRadius: '10px', whiteSpace: 'pre-wrap' }}>
              {diagnosis
                ? `Diagnosis: ${diagnosis.disease} (${Math.round(diagnosis.confidence * 100)}%)\nVariety: ${variety} | Root: ${rootType}\nModel: ${diagnosis.model || 'VGG-19 + VGG-16 + ResNet-50 Ensemble'}\nRecommended: ${diagnosis.recommendations?.[0]?.product || 'Standard orchard sanitation'}`
                : 'Upload a leaf photo above to generate a printable orchard diagnostic report.'}
            </pre>
          </article>

          {/* Local Device History */}
          <article className="card">
            <div className="section-title">
              <div>
                <div className="eyebrow">{t('history_eyebrow', 'Local Device Cache')}</div>
                <h3 style={{ fontSize: '17px', fontWeight: 800, color: 'var(--deep)' }}>
                  {t('history_title', 'Recent Field Checks')}
                </h3>
              </div>
              <button
                type="button"
                className="btn ghost"
                style={{ padding: '6px 10px', fontSize: '11px' }}
                onClick={() => {
                  setHistory([]);
                  localStorage.removeItem('applecare_diag_history');
                }}
              >
                {t('clear_btn', 'Clear')}
              </button>
            </div>
            <div className="history-list">
              {history.length > 0 ? (
                history.map((h, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--line)', fontSize: '12px' }}>
                    <b>{h.name}</b>
                    <span style={{ color: 'var(--muted)' }}>{h.confidence} · {h.time}</span>
                  </div>
                ))
              ) : (
                <small style={{ color: 'var(--muted)' }}>No checks saved yet.</small>
              )}
            </div>
          </article>
        </section>
      </div>

      {/* Educational Tips Grid */}
      <section className="tips-grid" style={{ marginTop: '30px' }}>
        <div className="tip-card">
          <b>🌿 {t('tip1_title', 'Canopy Airflow & Hygiene')}</b>
          <p>{t('tip1_desc', 'Prune lower branches and water sprouts to ensure light penetration. Spray 5% Urea on leaf litter post-harvest to rapidly decompose scab-bearing leaves.')}</p>
        </div>
        <div className="tip-card">
          <b>🧊 {t('tip2_title', 'Bitter Pit Prevention Booster')}</b>
          <p>{t('tip2_desc', 'During Fruit Growth, apply foliar Calcium Chloride at 3–4g per Litre (or Calcium Nitrate) at 15-day intervals to enhance cell wall firmness and cold storage life.')}</p>
        </div>
        <div className="tip-card">
          <b>🐝 {t('tip3_title', 'Honeybee Protection Protocol')}</b>
          <p>{t('tip3_desc', 'Strictly avoid all chemical insecticide and acaricide applications during Full Bloom. Spray only after dusk or dawn when pollinators are inactive.')}</p>
        </div>
      </section>
    </div>
  );
};
