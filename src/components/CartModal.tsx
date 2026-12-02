import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { placeStoreOrder } from '../services/api';

interface CartModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderPlaced: (orderNumber: string) => void;
}

const DISTRICTS = [
  'Shopian',
  'Baramulla',
  'Anantnag',
  'Pulwama',
  'Kupwara',
  'Budgam',
  'Srinagar',
  'Kulgam',
  'Ganderbal',
  'Bandipora',
];

export const CartModal: React.FC<CartModalProps> = ({ isOpen, onClose, onOrderPlaced }) => {
  const { cart, updateQuantity, removeFromCart, clearCart, totalAmount, totalCount } = useCart();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [district, setDistrict] = useState('Shopian');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successOrder, setSuccessOrder] = useState<{ orderNumber: string; total: number } | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      setErrorMsg('Your cart is empty.');
      return;
    }

    if (!/^\d{10}$/.test(phone.trim())) {
      setErrorMsg('Please enter a valid 10-digit mobile number.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const order = await placeStoreOrder({
        customer_name: name.trim(),
        customer_phone: phone.trim(),
        customer_email: email.trim() || undefined,
        district,
        delivery_address: address.trim(),
        payment_method: paymentMethod,
        notes: notes.trim() || undefined,
        items: cart.map((item) => {
          const unitPrice = item.unitPrice ?? item.product.price;
          const sizeLabel = item.selectedSize ?? item.product.size;
          return {
            product_id: item.product.id,
            name: item.product.name,
            category: item.product.category,
            size: sizeLabel,
            price: unitPrice,
            quantity: item.quantity,
            image_url: item.product.image_url,
            total: Number((unitPrice * item.quantity).toFixed(2)),
          };
        }),
      });

      clearCart();
      setSuccessOrder({
        orderNumber: order.order_number,
        total: order.total_amount,
      });
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to place order right now. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTrackCreatedOrder = () => {
    if (successOrder) {
      const num = successOrder.orderNumber;
      setSuccessOrder(null);
      onClose();
      onOrderPlaced(num);
    }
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
          maxHeight: '92vh',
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

        {successOrder ? (
          <div style={{ textAlign: 'center', padding: '16px 8px' }}>
            <div style={{ fontSize: '48px', marginBottom: '8px' }}>🎉</div>
            <div className="eyebrow" style={{ color: '#047857' }}>Order Placed Successfully</div>
            <h3 style={{ fontSize: '22px', fontWeight: 850, color: 'var(--deep)', margin: '4px 0 10px' }}>
              Order Confirmed
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--muted)', margin: '0 0 20px' }}>
              Your high-density equipment order has been saved. Save your tracking number below to follow order updates.
            </p>

            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '12px', padding: '16px', textAlign: 'left', marginBottom: '20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '11.5px', color: 'var(--muted)', fontWeight: 700 }}>TRACKING NUMBER:</span>
                <span style={{ fontSize: '14px', fontWeight: 850, color: 'var(--primary)' }}>
                  {successOrder.orderNumber}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                <span style={{ fontSize: '11.5px', color: 'var(--muted)', fontWeight: 700 }}>TOTAL AMOUNT:</span>
                <span style={{ fontSize: '14px', fontWeight: 850, color: 'var(--deep)' }}>
                  ₹{successOrder.total.toLocaleString('en-IN')}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '11.5px', color: 'var(--muted)', fontWeight: 700 }}>STATUS:</span>
                <span className="order-status-badge received">🟡 Received</span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                className="btn secondary"
                onClick={handleTrackCreatedOrder}
                style={{ flex: 1, padding: '11px', fontWeight: 750 }}
              >
                📦 Track Order Live
              </button>
              <button
                type="button"
                className="btn primary"
                onClick={() => {
                  setSuccessOrder(null);
                  onClose();
                }}
                style={{ flex: 1, padding: '11px', fontWeight: 750 }}
              >
                Continue Browsing
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="eyebrow">🛒 Orchard Input Checkout</div>
            <h3 style={{ fontSize: '20px', fontWeight: 850, color: 'var(--deep)', margin: '4px 0 14px' }}>
              High-Density Equipment Order ({totalCount} items)
            </h3>

            {cart.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '36px 12px', color: 'var(--muted)' }}>
                <div style={{ fontSize: '36px', marginBottom: '8px' }}>🛒</div>
                <b>Your cart is currently empty.</b>
                <p style={{ fontSize: '12px', marginTop: '4px' }}>Add items from the High-Density Store to place an order.</p>
              </div>
            ) : (
              <div style={{ marginBottom: '18px' }}>
                {cart.map((item) => {
                  const unitPrice = item.unitPrice ?? item.product.price;
                  const sizeLabel = item.selectedSize ?? item.product.size;
                  return (
                    <div
                      key={`${item.product.id}::${sizeLabel}`}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        padding: '10px 0',
                        borderBottom: '1px solid var(--line)',
                      }}
                    >
                      <img
                        src={item.product.image_url}
                        alt={item.product.name}
                        style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '8px' }}
                      />
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '13px', fontWeight: 750, color: 'var(--deep)' }}>
                          {item.product.name}
                        </div>
                        <div style={{ fontSize: '11px', color: 'var(--muted)' }}>
                          Size: <b>{sizeLabel}</b> · ₹{unitPrice.toLocaleString('en-IN')} each
                        </div>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1, sizeLabel)}
                          style={{ width: '26px', height: '26px', background: 'var(--bg)', borderRadius: '6px', border: '1px solid var(--line)', fontWeight: 800 }}
                        >
                          -
                        </button>
                        <span style={{ fontSize: '13px', fontWeight: 750, minWidth: '18px', textAlign: 'center' }}>
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1, sizeLabel)}
                          style={{ width: '26px', height: '26px', background: 'var(--bg)', borderRadius: '6px', border: '1px solid var(--line)', fontWeight: 800 }}
                        >
                          +
                        </button>
                      </div>

                      <div style={{ minWidth: '70px', textAlign: 'right' }}>
                        <b style={{ fontSize: '13px', color: 'var(--deep)' }}>
                          ₹{(unitPrice * item.quantity).toLocaleString('en-IN')}
                        </b>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.product.id, sizeLabel)}
                          style={{ display: 'block', marginLeft: 'auto', fontSize: '10.5px', color: 'var(--danger)', marginTop: '2px', cursor: 'pointer' }}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {cart.length > 0 && (
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div>
                    <label style={{ fontSize: '11.5px', fontWeight: 750, color: 'var(--ink)', display: 'block', marginBottom: '4px' }}>
                      Grower Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="store-search-input"
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--line)' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '11.5px', fontWeight: 750, color: 'var(--ink)', display: 'block', marginBottom: '4px' }}>
                      WhatsApp / Mobile No *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="10-digit mobile number"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="store-search-input"
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--line)' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div>
                    <label style={{ fontSize: '11.5px', fontWeight: 750, color: 'var(--ink)', display: 'block', marginBottom: '4px' }}>
                      Kashmir Orchard District *
                    </label>
                    <select
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="store-size-select"
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--line)' }}
                    >
                      {DISTRICTS.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '11.5px', fontWeight: 750, color: 'var(--ink)', display: 'block', marginBottom: '4px' }}>
                      Payment Option
                    </label>
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value)}
                      className="store-size-select"
                      style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--line)' }}
                    >
                      <option value="Cash on Delivery">💵 Cash on Delivery</option>
                      <option value="UPI on Delivery">📱 UPI / QR Code on Delivery</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 750, color: 'var(--ink)', display: 'block', marginBottom: '4px' }}>
                    Email (optional)
                  </label>
                  <input
                    type="email"
                    placeholder="Order confirmation email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="store-search-input"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--line)' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 750, color: 'var(--ink)', display: 'block', marginBottom: '4px' }}>
                    Delivery Address / Orchard Landmark *
                  </label>
                  <textarea
                    required
                    rows={2}
                    placeholder="Village, road, nearest landmark"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="store-search-input"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--line)', resize: 'vertical' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '11.5px', fontWeight: 750, color: 'var(--ink)', display: 'block', marginBottom: '4px' }}>
                    Optional Delivery Notes
                  </label>
                  <input
                    type="text"
                    placeholder="Any delivery timing or unloading notes"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="store-search-input"
                    style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid var(--line)' }}
                  />
                </div>

                <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '10px', padding: '12px 14px', marginTop: '4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', color: '#166534', marginBottom: '4px' }}>
                    <span>Subtotal:</span>
                    <span style={{ fontWeight: 700 }}>₹{totalAmount.toLocaleString('en-IN')}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12.5px', color: '#166534', marginBottom: '6px' }}>
                    <span>Kashmir Valley Delivery:</span>
                    <span style={{ fontWeight: 700, color: '#059669' }}>FREE</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '15px', fontWeight: 850, color: 'var(--deep)', borderTop: '1px dashed #86efac', paddingTop: '6px' }}>
                    <span>Grand Total:</span>
                    <span>₹{totalAmount.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {errorMsg && (
                  <div style={{ color: 'var(--danger)', fontSize: '12px', background: '#fef2f2', padding: '8px 10px', borderRadius: '6px', border: '1px solid #fecaca' }}>
                    ⚠️ {errorMsg}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="btn primary"
                  style={{ padding: '12px', fontSize: '14px', fontWeight: 800, borderRadius: '10px', marginTop: '4px' }}
                >
                  {isSubmitting ? 'Placing Order…' : '✅ Confirm Orchard Order'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
