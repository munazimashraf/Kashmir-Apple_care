import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer style={{ marginTop: '48px', borderTop: '1px solid var(--line)', background: '#ffffff', padding: '40px 0 90px' }}>
      <div className="shell" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '20px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <span style={{ fontSize: '24px' }}>🍏</span>
              <b style={{ fontSize: '18px', color: 'var(--deep)' }}>AppleCare Kashmir</b>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--muted)', maxWidth: '440px', lineHeight: '1.5' }}>
              AI-powered leaf pathology diagnosis, 7-day spray window forecasting, and SKUAST-K calibrated high-density orchard management system for the growers of Jammu & Kashmir.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap', fontSize: '12.5px' }}>
            <div>
              <div style={{ fontWeight: 800, color: 'var(--deep)', marginBottom: '8px' }}>ORCHARD ADVISORY</div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '6px', color: 'var(--muted)' }}>
                <li>SKUAST-K Extension, Shalimar</li>
                <li>Directorate of Horticulture J&K</li>
                <li>8-Stage Annual Spray Calendar</li>
                <li>High-Density M9 / MM106 Protocols</li>
              </ul>
            </div>

            <div>
              <div style={{ fontWeight: 800, color: 'var(--deep)', marginBottom: '8px' }}>GROWER HELPLINES</div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '6px', color: 'var(--muted)' }}>
                <li>Toll-Free Kisan Call: 1800-180-1234</li>
                <li>KVK Shopian: +91 94191 23456</li>
                <li>KVK Sopore/Baramulla: +91 97973 45678</li>
                <li>KVK Pulwama: +91 99065 67890</li>
              </ul>
            </div>
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--line)', paddingTop: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', fontSize: '12px', color: 'var(--muted)' }}>
          <div>
            © {new Date().getFullYear()} AppleCare Kashmir. All agricultural recommendations adhere to SKUAST-Kashmir plant pathology directives.
          </div>

          {/* DEVELOPER CREDIT */}
          <div style={{ fontWeight: 800, color: 'var(--deep)', background: '#ecfdf5', padding: '6px 14px', borderRadius: '99px', border: '1px solid #a7f3d0' }}>
            Developed by Munazim Ashraf Bhat
          </div>
        </div>
      </div>
    </footer>
  );
};
