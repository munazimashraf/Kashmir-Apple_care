import React, { useState, useEffect } from 'react';
import { trackStoreOrders } from '../services/api';
import { StoreOrder } from '../types';

interface OrderTrackerModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialQuery?: string;
}

const STATUS_STEPS = [
  { key: 'received', label: 'Received', icon: '📝' },
  { key: 'confirmed', label: 'Confirmed', icon: '✅' },
  { key: 'dispatched', label: 'Dispatched', icon: '🚚' },
  { key: 'delivered', label: 'Delivered', icon: '🍏' },
];

export const OrderTrackerModal: React.FC<OrderTrackerModalProps> = ({
  isOpen,
  onClose,
  initialQuery = '',
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (q = query) => {
    const trimmed = q.trim();
    if (!trimmed) return;

    setIsLoading(true);
    setErrorMsg(null);
    setSearched(true);
    try {
      const results = await trackStoreOrders(trimmed);
      setOrders(Array.isArray(results) ? results : []);
    } catch (err: any) {
      setOrders([]);
      setErrorMsg(err?.message || 'Unable to query order tracking server.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && initialQuery) {
      setQuery(initialQuery);
      handleSearch(initialQuery);
    } else if (!isOpen) {
      setErrorMsg(null);
    }
  }, [initialQuery, isOpen]);

  if (!isOpen) return null;

  const getStepClass = (stepKey: string, currentStatus: string) => {
    const orderLevels: Record<string, number> = {
      received: 1,
      confirmed: 2,
      dispatched: 3,
      delivered: 4,
    };
    const currentLevel = orderLevels[currentStatus] || 1;
    const thisLevel = orderLevels[stepKey] || 1;

    if (thisLevel < currentLevel) return 'completed';
    if (thisLevel === currentLevel) return 'current';
    return 'pending';
  };

  return (
    <div
      className="buy-modal-overlay"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.6)',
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
          maxWidth: '620px',
          width: '100%',
          maxHeight: '90vh',
          overflowY: 'auto',
          background: '#ffffff',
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

        <div className="eyebrow">📦 Live Order Tracker</div>
        <h3 style={{ fontSize: '20px', fontWeight: 850, color: 'var(--deep)', margin: '4px 0 12px' }}>
          Track Your High-Density Orders
        </h3>

        <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
          <input
            type="text"
            placeholder="Enter 10-digit Phone or Order ID (HD-2026-…)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="store-search-input"
            style={{ flex: 1, padding: '9px 12px', borderRadius: '10px', border: '1px solid var(--line)', fontSize: '13px' }}
          />
          <button
            type="button"
            className="btn primary"
            onClick={() => handleSearch()}
            disabled={isLoading}
            style={{ padding: '9px 18px', fontSize: '13px', fontWeight: 750, borderRadius: '10px' }}
          >
            {isLoading ? 'Searching…' : 'Search'}
          </button>
        </div>

        {errorMsg ? (
          <div style={{ padding: '14px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '10px', color: '#b91c1c', fontSize: '13px' }}>
            ⚠️ {errorMsg}
          </div>
        ) : orders.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {orders.map((o) => (
              <div
                key={o.id || o.order_number}
                style={{
                  background: 'var(--bg)',
                  border: '1px solid var(--line)',
                  borderRadius: '14px',
                  padding: '18px',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
                  <div>
                    <span style={{ fontSize: '11px', fontWeight: 750, color: 'var(--muted)' }}>ORDER NUMBER</span>
                    <div style={{ fontSize: '16px', fontWeight: 850, color: 'var(--primary)' }}>
                      {o.order_number}
                    </div>
                  </div>
                  <span className={`order-status-badge ${o.status}`} style={{ textTransform: 'capitalize' }}>
                    {o.status}
                  </span>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', margin: '16px 0 20px', position: 'relative' }}>
                  {STATUS_STEPS.map((st) => {
                    const cls = getStepClass(st.key, o.status);
                    return (
                      <div key={st.key} style={{ textAlign: 'center', flex: 1 }}>
                        <div
                          style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '50%',
                            margin: '0 auto 6px',
                            display: 'grid',
                            placeItems: 'center',
                            fontSize: '14px',
                            background: cls === 'completed' || cls === 'current' ? '#047857' : '#e2e8f0',
                            color: cls === 'completed' || cls === 'current' ? '#ffffff' : '#64748b',
                            boxShadow: cls === 'current' ? '0 0 0 4px rgba(4, 120, 87, 0.2)' : undefined,
                          }}
                        >
                          {st.icon}
                        </div>
                        <div style={{ fontSize: '11px', fontWeight: cls === 'current' ? 800 : 600, color: cls === 'current' ? '#047857' : 'var(--muted)' }}>
                          {st.label}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div style={{ background: '#fff', padding: '12px', borderRadius: '10px', fontSize: '12px', marginBottom: '12px', lineHeight: '1.6' }}>
                  <div>👤 <b>Grower:</b> {o.customer_name} ({o.customer_phone})</div>
                  <div>📍 <b>Delivery Address:</b> {o.delivery_address}, {o.district}</div>
                  <div>💳 <b>Payment Method:</b> {o.payment_method}</div>
                </div>

                <div style={{ fontSize: '12px' }}>
                  <b>Items in this order:</b>
                  <div style={{ marginTop: '6px' }}>
                    {o.items?.map((item, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid #e2e8f0' }}>
                        <span>
                          {item.name} {item.size ? `(${item.size})` : ''} × <b>{item.quantity}</b>
                        </span>
                        <span style={{ fontWeight: 700 }}>₹{item.total.toLocaleString('en-IN')}</span>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px', paddingTop: '8px', borderTop: '2px solid var(--line)', fontSize: '13px' }}>
                    <b>Total Amount:</b>
                    <b style={{ color: 'var(--deep)' }}>₹{o.total_amount.toLocaleString('en-IN')}</b>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : searched ? (
          <div style={{ textAlign: 'center', padding: '30px 12px', color: 'var(--muted)', fontSize: '13px' }}>
            No orders found matching "{query}". Please verify your phone number or Order ID.
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '24px', color: 'var(--muted)', fontSize: '12.5px' }}>
            Enter your registered phone number or order tracking ID above to check live delivery status.
          </div>
        )}
      </div>
    </div>
  );
};
