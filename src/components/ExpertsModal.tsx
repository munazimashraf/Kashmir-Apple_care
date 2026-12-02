import React, { useState, useEffect } from 'react';
import { fetchExperts } from '../services/api';
import { Expert } from '../types';

interface ExpertsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const FALLBACK_EXPERTS: Expert[] = [
  {
    id: 'exp_1',
    name: 'Kashmir Orchard Extension Helpline',
    role: 'Toll-Free Orchard Advisory',
    department: 'Directorate of Extension, Shalimar Campus',
    district: 'Srinagar / Valley-wide',
    phone: '18001801234',
    display_phone: '1800-180-1234 (Toll-Free)',
    whatsapp: '919419000000',
    hours: '10:00 AM – 04:30 PM (Mon–Sat)',
    languages: ['Kashmiri', 'Urdu', 'English'],
    is_tollfree: true,
  },
  {
    id: 'exp_2',
    name: 'Dr. Tariq Ahmad Mir',
    role: 'Senior Scientist (Plant Pathology)',
    department: 'Krishi Vigyan Kendra (KVK) Shopian',
    district: 'Shopian',
    phone: '9419123456',
    display_phone: '+91 94191 23456',
    whatsapp: '919419123456',
    hours: '09:30 AM – 05:00 PM',
    languages: ['Kashmiri', 'Urdu', 'English'],
    is_tollfree: false,
  },
  {
    id: 'exp_3',
    name: 'Dr. Showkat Ahmad Lone',
    role: 'Entomology & IPM Specialist',
    department: 'KVK Baramulla (Pattan / Sopore)',
    district: 'Baramulla',
    phone: '9797345678',
    display_phone: '+91 97973 45678',
    whatsapp: '919797345678',
    hours: '10:00 AM – 04:30 PM',
    languages: ['Kashmiri', 'Urdu'],
    is_tollfree: false,
  },
  {
    id: 'exp_4',
    name: 'Dr. Bilal Ahmad Bhat',
    role: 'Pomologist & Rootstock Specialist',
    department: 'KVK Pulwama (Malangpora)',
    district: 'Pulwama',
    phone: '9906567890',
    display_phone: '+91 99065 67890',
    whatsapp: '919906567890',
    hours: '10:00 AM – 04:30 PM',
    languages: ['Kashmiri', 'Urdu', 'English'],
    is_tollfree: false,
  },
  {
    id: 'exp_5',
    name: 'Dr. Shabir Ahmad Wani',
    role: 'Soil Science & Fertigation Expert',
    department: 'KVK Anantnag (Doeru)',
    district: 'Anantnag',
    phone: '9419876543',
    display_phone: '+91 94198 76543',
    whatsapp: '919419876543',
    hours: '10:00 AM – 04:30 PM',
    languages: ['Kashmiri', 'Urdu'],
    is_tollfree: false,
  },
];

export const ExpertsModal: React.FC<ExpertsModalProps> = ({ isOpen, onClose }) => {
  const [experts, setExperts] = useState<Expert[]>(FALLBACK_EXPERTS);
  const [districtFilter, setDistrictFilter] = useState('All');

  useEffect(() => {
    fetchExperts()
      .then((data) => {
        if (data && data.length > 0) setExperts(data);
      })
      .catch((_) => {});
  }, []);

  if (!isOpen) return null;

  const filtered = experts.filter((e) => {
    if (districtFilter === 'All') return true;
    return e.district.toLowerCase().includes(districtFilter.toLowerCase());
  });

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
          maxWidth: '660px',
          width: '100%',
          maxHeight: '90vh',
          overflowY: 'auto',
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

        <div className="eyebrow">📞 Direct Scientist Consultation</div>
        <h3 style={{ fontSize: '20px', fontWeight: 850, color: 'var(--deep)', margin: '4px 0 14px' }}>
          Kashmir Orchard & KVK Expert Directory
        </h3>
        <p style={{ fontSize: '12.5px', color: 'var(--muted)', marginBottom: '16px' }}>
          Connect directly via voice call or WhatsApp with university pathologists, entomologists, and apple specialists across Kashmir districts.
        </p>

        {/* District Filter */}
        <div style={{ marginBottom: '16px' }}>
          <select
            value={districtFilter}
            onChange={(e) => setDistrictFilter(e.target.value)}
            className="store-size-select"
            style={{ width: '100%', padding: '8px 12px', fontSize: '12.5px' }}
          >
            <option value="All">All Kashmir Agricultural Belts</option>
            <option value="Shopian">Shopian District (KVK Balpora)</option>
            <option value="Baramulla">Baramulla / Sopore (KVK Pattan)</option>
            <option value="Pulwama">Pulwama (KVK Malangpora)</option>
            <option value="Anantnag">Anantnag (KVK Doeru)</option>
            <option value="Srinagar">Srinagar (Shalimar Extension)</option>
          </select>
        </div>

        {/* List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filtered.map((exp) => (
            <div
              key={exp.id}
              style={{
                background: exp.is_tollfree ? '#eff6ff' : 'var(--bg)',
                border: exp.is_tollfree ? '1px solid #bfdbfe' : '1px solid var(--line)',
                borderRadius: '12px',
                padding: '16px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <b style={{ fontSize: '14.5px', color: 'var(--deep)' }}>{exp.name}</b>
                    {exp.is_tollfree && (
                      <span style={{ background: '#2563eb', color: '#fff', fontSize: '10px', padding: '2px 6px', borderRadius: '4px', fontWeight: 750 }}>
                        TOLL-FREE
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: '12px', color: '#047857', fontWeight: 700 }}>
                    {exp.role}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '2px' }}>
                    {exp.department} · {exp.district}
                  </div>
                  <div style={{ fontSize: '10.5px', color: 'var(--muted)', marginTop: '4px' }}>
                    🕒 Available: {exp.hours} · 🌐 {exp.languages?.join(', ')}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '6px' }}>
                  <a
                    href={`tel:${exp.phone}`}
                    style={{
                      background: '#047857',
                      color: '#fff',
                      padding: '7px 12px',
                      borderRadius: '8px',
                      fontSize: '12px',
                      fontWeight: 750,
                      textDecoration: 'none',
                    }}
                  >
                    📞 Call
                  </a>

                  {exp.whatsapp && (
                    <a
                      href={`https://wa.me/${exp.whatsapp}?text=${encodeURIComponent(
                        'Salam Dr. Sahib. I am an apple orchardist in Kashmir and need advice regarding apple leaf spray recommendations.'
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        background: '#25d366',
                        color: '#fff',
                        padding: '7px 12px',
                        borderRadius: '8px',
                        fontSize: '12px',
                        fontWeight: 750,
                        textDecoration: 'none',
                      }}
                    >
                      💬 WhatsApp
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
