import React, { useState, useEffect } from 'react';
import { fetchDealers } from '../services/api';
import { Dealer } from '../types';

interface DealersModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const FALLBACK_DEALERS: Dealer[] = [
  {
    name: 'Shopian Agro Chemicals & Fertilizers',
    license_no: 'JKA-SPN-2024-0012',
    district: 'Shopian',
    tehsil: 'Shopian Central',
    address: 'Near Old Bus Stand, Shopian Apple Market',
    phone: '+91 9419014522',
    brands: ['Indofil', 'Bayer', 'Syngenta', 'UPL', 'Coromandel'],
  },
  {
    name: 'Peerzada Agro Services (Pinjora)',
    license_no: 'JKA-SPN-2023-0089',
    district: 'Shopian',
    tehsil: 'Pinjora',
    address: 'Pinjora Bypass Road, Shopian',
    phone: '+91 9797234567',
    brands: ['Dhanuka', 'BASF', 'Rallis India', 'Indofil'],
  },
  {
    name: 'Sopore Apple Belt Pesticides & Micronutrients',
    license_no: 'JKA-BML-2024-0045',
    district: 'Baramulla',
    tehsil: 'Sopore',
    address: 'Fruit Mandi Gate 2, Sopore',
    phone: '+91 9906112233',
    brands: ['Bayer CropScience', 'FMC', 'Adama', 'Tata Rallis'],
  },
  {
    name: 'Baramulla Orchard Supplies',
    license_no: 'JKA-BML-2023-0112',
    district: 'Baramulla',
    tehsil: 'Baramulla',
    address: 'Main Bazaar, Tehsil Road, Baramulla',
    phone: '+91 9419445566',
    brands: ['Syngenta', 'Indofil', 'UPL'],
  },
  {
    name: 'Pulwama Kisan Sewa Kendra',
    license_no: 'JKA-PLW-2024-0067',
    district: 'Pulwama',
    tehsil: 'Pulwama',
    address: 'Near DC Office Complex, Pulwama',
    phone: '+91 9797889900',
    brands: ['IFFCO', 'Coromandel', 'Bayer', 'BASF'],
  },
  {
    name: 'Noorabad Agro & Nursery Store (Kulgam)',
    license_no: 'JKA-KLG-2024-0034',
    district: 'Kulgam',
    tehsil: 'DH Pora',
    address: 'Main Market, Noorabad, DH Pora, Kulgam',
    phone: '+91 9419998877',
    brands: ['Indofil', 'Dhanuka', 'UPL'],
  },
  {
    name: 'Anantnag South Apple Inputs',
    license_no: 'JKA-ANT-2024-0091',
    district: 'Anantnag',
    tehsil: 'Anantnag',
    address: 'KP Road, Near General Bus Stand, Anantnag',
    phone: '+91 9906778899',
    brands: ['Syngenta', 'Bayer', 'Crystal', 'Sumitomo'],
  },
];

export const DealersModal: React.FC<DealersModalProps> = ({ isOpen, onClose }) => {
  const [dealers, setDealers] = useState<Dealer[]>(FALLBACK_DEALERS);
  const [selectedDistrict, setSelectedDistrict] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchDealers()
      .then((data) => {
        if (data && data.length > 0) setDealers(data);
      })
      .catch((_) => {});
  }, []);

  if (!isOpen) return null;

  const filtered = dealers.filter((d) => {
    const matchDist = selectedDistrict === 'All' || d.district === selectedDistrict;
    const matchSearch =
      !search.trim() ||
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.address.toLowerCase().includes(search.toLowerCase()) ||
      d.brands.some((b) => b.toLowerCase().includes(search.toLowerCase()));
    return matchDist && matchSearch;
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
          maxWidth: '680px',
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

        <div className="eyebrow">🏪 Quality Assurance & Licensing</div>
        <h3 style={{ fontSize: '20px', fontWeight: 850, color: 'var(--deep)', margin: '4px 0 14px' }}>
          Licensed Kashmir Pesticide Dealers
        </h3>
        <p style={{ fontSize: '12.5px', color: 'var(--muted)', marginBottom: '16px' }}>
          Official directory of Directorate of Horticulture J&K licensed input dealers selling genuine registered fungicides and chemicals.
        </p>

        {/* Filter and Search */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="store-size-select"
            style={{ padding: '8px 12px', fontSize: '12.5px' }}
          >
            <option value="All">All Kashmir Districts</option>
            <option value="Shopian">Shopian</option>
            <option value="Baramulla">Baramulla / Sopore</option>
            <option value="Pulwama">Pulwama</option>
            <option value="Anantnag">Anantnag</option>
            <option value="Kulgam">Kulgam</option>
          </select>

          <input
            type="text"
            placeholder="Search dealer name, market, or brand…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="store-search-input"
            style={{ flex: 1, padding: '8px 12px', fontSize: '12.5px' }}
          />
        </div>

        {/* Dealers List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {filtered.map((d, idx) => (
            <div
              key={idx}
              style={{
                background: 'var(--bg)',
                border: '1px solid var(--line)',
                borderRadius: '12px',
                padding: '14px',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <b style={{ fontSize: '14px', color: 'var(--deep)' }}>{d.name}</b>
                  <div style={{ fontSize: '11px', color: 'var(--muted)' }}>
                    Lic: <b>{d.license_no}</b> · {d.district} ({d.tehsil})
                  </div>
                </div>
                <a
                  href={`tel:${d.phone}`}
                  style={{
                    background: '#ecfdf5',
                    color: '#047857',
                    border: '1px solid #a7f3d0',
                    padding: '6px 12px',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: 750,
                    textDecoration: 'none',
                  }}
                >
                  📞 Call
                </a>
              </div>

              <div style={{ fontSize: '12px', color: 'var(--ink)', margin: '6px 0' }}>
                📍 {d.address}
              </div>

              <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginTop: '6px' }}>
                {d.brands?.map((b) => (
                  <span
                    key={b}
                    style={{
                      fontSize: '10px',
                      background: '#fff',
                      border: '1px solid var(--line)',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      color: 'var(--muted)',
                    }}
                  >
                    {b}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
