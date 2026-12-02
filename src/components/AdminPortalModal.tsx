import React, { useState, useEffect, useCallback } from 'react';
import {
  adminLogin,
  fetchAdminOrders,
  fetchAdminStats,
  fetchStoreProducts,
  updateOrderStatus,
  createAdminProduct,
  updateAdminProduct,
  deleteAdminProduct,
  uploadAdminProductPhoto,
} from '../services/api';
import { AdminStats, OrderStatus, ProductSizeVariant, StoreOrder, StoreProduct } from '../types';

interface AdminPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProductsChanged?: () => void;
}

const EMPTY_STATS: AdminStats = {
  total_orders: 0,
  received_orders: 0,
  confirmed_orders: 0,
  dispatched_orders: 0,
  delivered_orders: 0,
  cancelled_orders: 0,
  total_revenue: 0,
  total_products: 0,
  in_stock_products: 0,
};

export const AdminPortalModal: React.FC<AdminPortalModalProps> = ({
  isOpen,
  onClose,
  onProductsChanged,
}) => {
  const [token, setToken] = useState<string | null>(() => {
    const saved = localStorage.getItem('applecare_admin_token');
    if (saved && saved.startsWith('demo_admin_')) {
      localStorage.removeItem('applecare_admin_token');
      return null;
    }
    return saved || null;
  });

  // Login form state (clean, no prefilled credentials)
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<'orders' | 'products' | 'addProduct'>('orders');
  const [stats, setStats] = useState<AdminStats>(EMPTY_STATS);
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [products, setProducts] = useState<StoreProduct[]>([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [loadingData, setLoadingData] = useState(false);
  const [dashboardError, setDashboardError] = useState<string | null>(null);

  // Product Add / Edit form state
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState('Rootstocks & Trees');
  const [sizeVariants, setSizeVariants] = useState<Array<{ size: string; price: string }>>([
    { size: '', price: '' },
  ]);
  const [prodStock, setProdStock] = useState('50');
  const [prodBadge, setProdBadge] = useState('');
  const [prodImage, setProdImage] = useState('');
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [prodDesc, setProdDesc] = useState('');
  const [productNotice, setProductNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [savingProduct, setSavingProduct] = useState(false);

  const handleLogout = useCallback(() => {
    setToken(null);
    localStorage.removeItem('applecare_admin_token');
    setOrders([]);
    setStats(EMPTY_STATS);
    setDashboardError(null);
  }, []);

  const loadDashboardData = useCallback(async () => {
    if (!token) return;
    setLoadingData(true);
    setDashboardError(null);
    try {
      const [statsData, ordersData, productsData] = await Promise.all([
        fetchAdminStats(token),
        fetchAdminOrders(token, statusFilter),
        fetchStoreProducts(),
      ]);
      setStats(statsData);
      setOrders(Array.isArray(ordersData) ? ordersData : []);
      setProducts(Array.isArray(productsData) ? productsData : []);
    } catch (err: any) {
      const msg = err?.message || 'Failed to load admin dashboard data.';
      if (msg.toLowerCase().includes('401') || msg.toLowerCase().includes('token') || msg.toLowerCase().includes('unauthorized')) {
        handleLogout();
        setLoginError('Your admin session expired. Please sign in again.');
      } else {
        setDashboardError(msg);
      }
    } finally {
      setLoadingData(false);
    }
  }, [token, statusFilter, handleLogout]);

  useEffect(() => {
    if (token && isOpen) {
      loadDashboardData();
    }
  }, [token, isOpen, loadDashboardData]);

  if (!isOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setLoginError(null);

    try {
      const res = await adminLogin(email.trim(), password);
      if (!res?.access_token) {
        throw new Error('Authentication failed: no access token returned.');
      }
      setToken(res.access_token);
      localStorage.setItem('applecare_admin_token', res.access_token);
      setPassword('');
    } catch (err: any) {
      setLoginError(err?.message || 'Invalid administrator credentials.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    if (!token) return;
    const prevOrders = orders;
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
    );

    try {
      await updateOrderStatus(token, orderId, newStatus);
      const updatedStats = await fetchAdminStats(token);
      setStats(updatedStats);
    } catch (err: any) {
      setOrders(prevOrders);
      setDashboardError(err?.message || 'Could not update order status.');
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    setUploadingPhoto(true);
    setProductNotice(null);
    try {
      const res = await uploadAdminProductPhoto(token, file);
      setProdImage(res.url);
    } catch (err: any) {
      setProductNotice({ type: 'err', text: err?.message || 'Photo upload failed.' });
    } finally {
      setUploadingPhoto(false);
    }
  };

  const resetProductForm = () => {
    setEditingProductId(null);
    setProdName('');
    setProdCategory('Rootstocks & Trees');
    setSizeVariants([{ size: '', price: '' }]);
    setProdStock('50');
    setProdBadge('');
    setProdImage('');
    setProdDesc('');
  };

  const handleStartEditProduct = (p: StoreProduct) => {
    setEditingProductId(p.id);
    setProdName(p.name);
    setProdCategory(p.category);
    const existingVariants =
      p.size_variants && p.size_variants.length > 0
        ? p.size_variants.map((v) => ({ size: v.size, price: String(v.price) }))
        : [{ size: p.size, price: String(p.price) }];
    setSizeVariants(existingVariants);
    setProdStock(String(p.stock_quantity));
    setProdBadge(p.badge || '');
    setProdImage(p.image_url || '');
    setProdDesc(p.description || '');
    setProductNotice(null);
    setActiveTab('addProduct');
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    if (!prodImage.trim()) {
      setProductNotice({ type: 'err', text: 'Please upload a product photo or enter an image URL.' });
      return;
    }

    const cleanedVariants: ProductSizeVariant[] = sizeVariants
      .map((row) => ({
        size: row.size.trim(),
        price: parseFloat(row.price),
      }))
      .filter((row) => row.size.length > 0 && !Number.isNaN(row.price) && row.price >= 0);

    if (cleanedVariants.length === 0) {
      setProductNotice({ type: 'err', text: 'Please enter at least one valid size and price.' });
      return;
    }

    setSavingProduct(true);
    setProductNotice(null);

    const payload = {
      name: prodName.trim(),
      category: prodCategory,
      size: cleanedVariants[0].size,
      price: cleanedVariants[0].price,
      size_variants: cleanedVariants,
      stock_quantity: parseInt(prodStock, 10) || 0,
      image_url: prodImage.trim(),
      description: prodDesc.trim(),
      in_stock: (parseInt(prodStock, 10) || 0) > 0,
      badge: prodBadge.trim() || null,
    };

    try {
      if (editingProductId) {
        await updateAdminProduct(token, editingProductId, payload);
        setProductNotice({ type: 'ok', text: 'Product & size rates updated successfully!' });
      } else {
        await createAdminProduct(token, payload);
        setProductNotice({ type: 'ok', text: 'Product added to the High-Density Store!' });
      }

      resetProductForm();
      await loadDashboardData();
      onProductsChanged?.();
    } catch (err: any) {
      setProductNotice({ type: 'err', text: err?.message || 'Failed to save product.' });
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (productId: string, name: string) => {
    if (!token) return;
    if (!window.confirm(`Delete "${name}" from the store catalog?`)) return;
    try {
      await deleteAdminProduct(token, productId);
      await loadDashboardData();
      onProductsChanged?.();
    } catch (err: any) {
      setDashboardError(err?.message || 'Failed to delete product.');
    }
  };

  return (
    <div
      className="buy-modal-overlay"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.7)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10000,
        padding: '16px',
      }}
      onClick={onClose}
    >
      <div
        className="admin-modal-card"
        style={{
          maxWidth: '960px',
          width: '100%',
          maxHeight: '92vh',
          overflowY: 'auto',
          background: '#ffffff',
          padding: '28px',
          borderRadius: '22px',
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

        {!token ? (
          /* Admin Login Screen */
          <div style={{ maxWidth: '440px', margin: '30px auto', textAlign: 'center' }}>
            <div style={{ fontSize: '42px', marginBottom: '10px' }}>🔐</div>
            <div className="eyebrow">Store Administration</div>
            <h3 style={{ fontSize: '22px', fontWeight: 850, color: 'var(--deep)', margin: '4px 0 8px' }}>
              High-Density Store Admin Login
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--muted)', margin: '0 0 20px' }}>
              Sign in with your administrator credentials to manage store products and customer orders.
            </p>

            <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '12px', textAlign: 'left' }}>
              <div>
                <label
                  htmlFor="adminEmailInput"
                  style={{ fontSize: '12px', fontWeight: 750, color: 'var(--ink)', display: 'block', marginBottom: '4px' }}
                >
                  Admin Email / Username
                </label>
                <input
                  id="adminEmailInput"
                  type="text"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter admin email or username"
                  className="store-search-input"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '1px solid var(--line)' }}
                />
              </div>

              <div>
                <label
                  htmlFor="adminPasswordInput"
                  style={{ fontSize: '12px', fontWeight: 750, color: 'var(--ink)', display: 'block', marginBottom: '4px' }}
                >
                  Password
                </label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <input
                    id="adminPasswordInput"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter admin password"
                    className="store-search-input"
                    style={{ width: '100%', padding: '9px 76px 9px 12px', borderRadius: '8px', border: '1px solid var(--line)' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    style={{
                      position: 'absolute',
                      right: '8px',
                      background: '#f1f5f9',
                      border: '1px solid var(--line)',
                      borderRadius: '6px',
                      padding: '4px 8px',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      color: 'var(--deep)',
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                    }}
                  >
                    {showPassword ? '🙈 Hide' : '👁️ View'}
                  </button>
                </div>
              </div>

              {loginError && (
                <div style={{ padding: '8px 12px', borderRadius: '8px', fontSize: '12px', background: '#fee2e2', color: '#b91c1c', border: '1px solid #fecaca' }}>
                  ⚠️ {loginError}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoggingIn}
                className="btn primary"
                style={{ padding: '11px', fontSize: '13.5px', fontWeight: 800, borderRadius: '10px', marginTop: '4px' }}
              >
                {isLoggingIn ? 'Verifying Credentials…' : '🔓 Sign In to Admin Dashboard'}
              </button>
            </form>
          </div>
        ) : (
          /* Admin Dashboard */
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--line)', paddingBottom: '14px', marginBottom: '20px' }}>
              <div>
                <div className="eyebrow" style={{ color: '#047857' }}>Store & Logistics Management</div>
                <h3 style={{ fontSize: '20px', fontWeight: 850, color: 'var(--deep)', margin: '2px 0' }}>
                  High-Density Store Administration
                </h3>
                <span style={{ fontSize: '11.5px', color: 'var(--muted)' }}>
                  Live database session active
                </span>
              </div>

              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  className="btn secondary"
                  onClick={loadDashboardData}
                  style={{ padding: '6px 12px', fontSize: '12px' }}
                >
                  🔄 Refresh
                </button>
                <button
                  type="button"
                  className="btn ghost"
                  onClick={handleLogout}
                  style={{ padding: '6px 14px', fontSize: '12px', color: 'var(--danger)' }}
                >
                  🚪 Sign Out
                </button>
              </div>
            </div>

            {stats.persistent_db === false && (
              <div style={{ marginBottom: '16px', padding: '12px 14px', borderRadius: '10px', fontSize: '12.5px', background: '#fffbeb', color: '#92400e', border: '1px solid #fde68a', lineHeight: '1.5' }}>
                <b>⚠️ Ephemeral Storage Notice:</b> The backend is currently running on local SQLite inside Render&apos;s temporary container. Whenever Render restarts or redeploys, saved products & orders reset. To save products permanently across deploys, add a free PostgreSQL <code>DATABASE_URL</code> (e.g. from Neon or Supabase) in your Render service Environment Variables.
              </div>
            )}

            {dashboardError && (
              <div style={{ marginBottom: '16px', padding: '10px 14px', borderRadius: '8px', fontSize: '12.5px', background: '#fee2e2', color: '#b91c1c', border: '1px solid #fecaca' }}>
                ⚠️ {dashboardError}
              </div>
            )}

            {/* KPI Metrics */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '10px', marginBottom: '24px' }}>
              <div style={{ background: '#f8fafc', border: '1px solid var(--line)', padding: '12px', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '10.5px', fontWeight: 700, color: 'var(--muted)' }}>TOTAL ORDERS</div>
                <b style={{ fontSize: '20px', color: 'var(--deep)' }}>{stats.total_orders}</b>
              </div>
              <div style={{ background: '#fefce8', border: '1px solid #fef08a', padding: '12px', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#854d0e' }}>RECEIVED</div>
                <b style={{ fontSize: '20px', color: '#a16207' }}>{stats.received_orders}</b>
              </div>
              <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', padding: '12px', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#1e40af' }}>CONFIRMED</div>
                <b style={{ fontSize: '20px', color: '#1d4ed8' }}>{stats.confirmed_orders}</b>
              </div>
              <div style={{ background: '#fdf4ff', border: '1px solid #f5d0fe', padding: '12px', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#86198f' }}>DISPATCHED</div>
                <b style={{ fontSize: '20px', color: '#a21caf' }}>{stats.dispatched_orders}</b>
              </div>
              <div style={{ background: '#ecfdf5', border: '1px solid #a7f3d0', padding: '12px', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#065f46' }}>DELIVERED</div>
                <b style={{ fontSize: '20px', color: '#047857' }}>{stats.delivered_orders}</b>
              </div>
              <div style={{ background: '#f0fdf4', border: '1px solid #86efac', padding: '12px', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '10.5px', fontWeight: 700, color: '#166534' }}>REVENUE</div>
                <b style={{ fontSize: '17px', color: 'var(--deep)' }}>₹{stats.total_revenue.toLocaleString('en-IN')}</b>
              </div>
            </div>

            {/* Tabs */}
            <div className="orchard-btn-group" style={{ marginBottom: '20px', paddingBottom: '12px', borderBottom: '1px solid var(--line)' }}>
              <button
                type="button"
                className={`orchard-btn ${activeTab === 'orders' ? 'active' : ''}`}
                onClick={() => setActiveTab('orders')}
              >
                📋 Customer Orders ({orders.length})
              </button>
              <button
                type="button"
                className={`orchard-btn ${activeTab === 'products' ? 'active' : ''}`}
                onClick={() => setActiveTab('products')}
              >
                📦 Manage Products ({products.length})
              </button>
              <button
                type="button"
                className={`orchard-btn ${activeTab === 'addProduct' ? 'active' : ''}`}
                onClick={() => {
                  if (activeTab !== 'addProduct') {
                    setProductNotice(null);
                  }
                  setActiveTab('addProduct');
                }}
              >
                {editingProductId ? '✏️ Edit Product' : '＋ Add New Product'}
              </button>
            </div>

            {/* Orders Tab */}
            {activeTab === 'orders' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
                  <b style={{ fontSize: '14px', color: 'var(--deep)' }}>Customer Orders</b>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="store-size-select"
                    style={{ padding: '6px 12px', fontSize: '12px' }}
                  >
                    <option value="all">All Statuses</option>
                    <option value="received">Received</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="dispatched">Dispatched</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                {loadingData ? (
                  <div style={{ textAlign: 'center', padding: '30px', color: 'var(--muted)' }}>
                    Loading live orders…
                  </div>
                ) : orders.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '32px', background: 'var(--bg)', borderRadius: '12px', border: '1px dashed var(--line)', color: 'var(--muted)', fontSize: '13px' }}>
                    No customer orders recorded yet.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {orders.map((o) => (
                      <div
                        key={o.id}
                        style={{
                          background: 'var(--bg)',
                          border: '1px solid var(--line)',
                          borderRadius: '12px',
                          padding: '14px 18px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '10px',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                          <div>
                            <span style={{ fontSize: '13.5px', fontWeight: 850, color: 'var(--primary)' }}>
                              {o.order_number}
                            </span>
                            <span style={{ fontSize: '11px', color: 'var(--muted)', marginLeft: '8px' }}>
                              {new Date(o.created_at).toLocaleString()}
                            </span>
                            <div style={{ fontSize: '12.5px', fontWeight: 750, color: 'var(--deep)', marginTop: '2px' }}>
                              👤 {o.customer_name} ({o.customer_phone}) · 📍 {o.district} ({o.delivery_address})
                            </div>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span style={{ fontSize: '13.5px', fontWeight: 850, color: 'var(--deep)' }}>
                              ₹{o.total_amount.toLocaleString('en-IN')}
                            </span>
                            <select
                              value={o.status}
                              onChange={(e) => handleStatusChange(o.id, e.target.value as OrderStatus)}
                              className={`order-status-badge ${o.status}`}
                              style={{
                                cursor: 'pointer',
                                padding: '4px 8px',
                                border: '1px solid var(--line)',
                                borderRadius: '8px',
                                fontSize: '12px',
                                fontWeight: 750,
                              }}
                            >
                              <option value="received">🟡 Received</option>
                              <option value="confirmed">🔵 Confirmed</option>
                              <option value="dispatched">🟣 Dispatched</option>
                              <option value="delivered">🟢 Delivered</option>
                              <option value="cancelled">🔴 Cancelled</option>
                            </select>
                          </div>
                        </div>

                        <div style={{ background: '#fff', padding: '8px 12px', borderRadius: '8px', fontSize: '11.5px', color: 'var(--muted)' }}>
                          {o.items?.map((it, idx) => (
                            <span key={idx} style={{ marginRight: '14px' }}>
                              • {it.name} {it.size ? `(${it.size})` : ''} × <b>{it.quantity}</b>
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Manage Products Tab */}
            {activeTab === 'products' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
                  <b style={{ fontSize: '14px', color: 'var(--deep)' }}>Store Catalog ({products.length})</b>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    {products.length > 0 && (
                      <button
                        type="button"
                        className="btn secondary"
                        style={{ padding: '6px 12px', fontSize: '12px' }}
                        onClick={() => {
                          const blob = new Blob([JSON.stringify(products, null, 2)], { type: 'application/json' });
                          const url = URL.createObjectURL(blob);
                          const a = document.createElement('a');
                          a.href = url;
                          a.download = `applecare-products-backup-${new Date().toISOString().slice(0, 10)}.json`;
                          a.click();
                          URL.revokeObjectURL(url);
                        }}
                      >
                        ⬇️ Export Backup JSON
                      </button>
                    )}
                    <label className="btn secondary" style={{ padding: '6px 12px', fontSize: '12px', cursor: 'pointer' }}>
                      ⬆️ Restore Backup JSON
                      <input
                        type="file"
                        accept="application/json"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file || !token) return;
                          try {
                            const text = await file.text();
                            const list = JSON.parse(text);
                            if (!Array.isArray(list)) throw new Error('Invalid backup JSON array.');
                            for (const item of list) {
                              await createAdminProduct(token, {
                                name: item.name,
                                category: item.category,
                                size: item.size,
                                price: Number(item.price),
                                size_variants: item.size_variants || [{ size: item.size, price: Number(item.price) }],
                                image_url: item.image_url,
                                description: item.description || '',
                                stock_quantity: Number(item.stock_quantity ?? 50),
                                in_stock: Boolean(item.in_stock ?? true),
                                badge: item.badge || null,
                              });
                            }
                            await loadDashboardData();
                            onProductsChanged?.();
                          } catch (err: any) {
                            setDashboardError(err?.message || 'Could not restore catalog backup.');
                          } finally {
                            e.target.value = '';
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>

                {products.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '32px', background: 'var(--bg)', borderRadius: '12px', border: '1px dashed var(--line)', color: 'var(--muted)', fontSize: '13px' }}>
                    No products in the catalog yet. Switch to "Add New Product" to create your first item.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    {products.map((p) => (
                      <div
                        key={p.id}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: '12px',
                          background: 'var(--bg)',
                          border: '1px solid var(--line)',
                          borderRadius: '12px',
                          padding: '12px 14px',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          {p.image_url && (
                            <img
                              src={p.image_url}
                              alt={p.name}
                              style={{ width: '48px', height: '48px', objectFit: 'cover', borderRadius: '8px' }}
                            />
                          )}
                          <div>
                            <b style={{ fontSize: '13.5px', color: 'var(--deep)' }}>{p.name}</b>
                            <div style={{ fontSize: '11.5px', color: 'var(--muted)' }}>
                              {p.category} · Stock: {p.stock_quantity} ·{' '}
                              {p.size_variants && p.size_variants.length > 0 ? (
                                p.size_variants.map((v, idx) => (
                                  <span key={idx} style={{ marginRight: '8px' }}>
                                    <b>{v.size}</b>: ₹{Number(v.price).toLocaleString('en-IN')}
                                  </span>
                                ))
                              ) : (
                                <>
                                  {p.size} · <b>₹{p.price.toLocaleString('en-IN')}</b>
                                </>
                              )}
                            </div>
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                          <button
                            type="button"
                            className="btn secondary"
                            onClick={() => handleStartEditProduct(p)}
                            style={{ fontSize: '12px', padding: '6px 10px' }}
                          >
                            ✏️ Edit
                          </button>
                          <button
                            type="button"
                            className="btn ghost"
                            onClick={() => handleDeleteProduct(p.id, p.name)}
                            style={{ color: 'var(--danger)', fontSize: '12px', padding: '6px 10px' }}
                          >
                            🗑️ Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Add / Edit Product Tab */}
            {activeTab === 'addProduct' && (
              <form onSubmit={handleSaveProduct} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {editingProductId && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#eff6ff', border: '1px solid #bfdbfe', padding: '8px 12px', borderRadius: '8px', fontSize: '12.5px', color: '#1e40af' }}>
                    <span>✏️ Editing existing product: <b>{prodName}</b></span>
                    <button
                      type="button"
                      className="btn ghost"
                      onClick={resetProductForm}
                      style={{ fontSize: '11.5px', padding: '4px 10px' }}
                    >
                      Cancel Edit
                    </button>
                  </div>
                )}

                {productNotice && (
                  <div
                    style={{
                      background: productNotice.type === 'ok' ? '#ecfdf5' : '#fef2f2',
                      color: productNotice.type === 'ok' ? '#065f46' : '#b91c1c',
                      border: `1px solid ${productNotice.type === 'ok' ? '#a7f3d0' : '#fecaca'}`,
                      padding: '10px 14px',
                      borderRadius: '8px',
                      fontSize: '13px',
                      fontWeight: 700,
                    }}
                  >
                    {productNotice.type === 'ok' ? '✅' : '⚠️'} {productNotice.text}
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 750, color: 'var(--ink)', display: 'block', marginBottom: '4px' }}>
                      Product Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Product name"
                      value={prodName}
                      onChange={(e) => setProdName(e.target.value)}
                      className="store-search-input"
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--line)' }}
                    />
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 750, color: 'var(--ink)', display: 'block', marginBottom: '4px' }}>
                      Type / Category *
                    </label>
                    <select
                      value={prodCategory}
                      onChange={(e) => setProdCategory(e.target.value)}
                      className="store-size-select"
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--line)' }}
                    >
                      <option value="Rootstocks & Trees">Rootstocks & Trees</option>
                      <option value="Trellis & Support">Trellis & Support</option>
                      <option value="Drip Irrigation">Drip Irrigation</option>
                      <option value="Hail Protection">Hail Protection</option>
                      <option value="Tools & Nutrition">Tools & Nutrition</option>
                    </select>
                  </div>
                </div>

                {/* Sizes & Rates Section */}
                <div style={{ background: 'var(--bg)', border: '1px solid var(--line)', borderRadius: '12px', padding: '14px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '8px' }}>
                    <div>
                      <label style={{ fontSize: '12px', fontWeight: 800, color: 'var(--deep)', display: 'block' }}>
                        Sizes / Types & Rates (₹ INR) *
                      </label>
                      <span style={{ fontSize: '11px', color: 'var(--muted)' }}>
                        Add one or multiple sizes (e.g. 3&apos; @ ₹1500, 4&apos; @ ₹2000) for this product.
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn secondary"
                      onClick={() => setSizeVariants((prev) => [...prev, { size: '', price: '' }])}
                      style={{ padding: '6px 12px', fontSize: '12px', fontWeight: 750 }}
                    >
                      ＋ Add Another Size & Rate
                    </button>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {sizeVariants.map((variant, idx) => (
                      <div key={idx} style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr auto', gap: '8px', alignItems: 'center' }}>
                        <input
                          type="text"
                          required
                          placeholder={`Size ${idx + 1} (e.g. 3', 4', 12 ft)`}
                          value={variant.size}
                          onChange={(e) => {
                            const val = e.target.value;
                            setSizeVariants((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, size: val } : r))
                            );
                          }}
                          className="store-search-input"
                          style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--line)', background: '#fff' }}
                        />
                        <input
                          type="number"
                          required
                          min="0"
                          step="0.01"
                          placeholder="Price (₹ INR)"
                          value={variant.price}
                          onChange={(e) => {
                            const val = e.target.value;
                            setSizeVariants((prev) =>
                              prev.map((r, i) => (i === idx ? { ...r, price: val } : r))
                            );
                          }}
                          className="store-search-input"
                          style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--line)', background: '#fff' }}
                        />
                        {sizeVariants.length > 1 && (
                          <button
                            type="button"
                            className="btn ghost"
                            onClick={() =>
                              setSizeVariants((prev) => prev.filter((_, i) => i !== idx))
                            }
                            title="Remove size option"
                            style={{ color: 'var(--danger)', padding: '6px 10px', fontSize: '13px' }}
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: 750, color: 'var(--ink)', display: 'block', marginBottom: '4px' }}>
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={prodStock}
                    onChange={(e) => setProdStock(e.target.value)}
                    className="store-search-input"
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--line)' }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 750, color: 'var(--ink)', display: 'block', marginBottom: '4px' }}>
                      Upload Product Photo *
                    </label>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handlePhotoUpload}
                      style={{ fontSize: '12px' }}
                    />
                    {uploadingPhoto && (
                      <div style={{ fontSize: '11px', color: 'var(--primary)', marginTop: '4px' }}>Uploading photo…</div>
                    )}
                  </div>
                  <div>
                    <label style={{ fontSize: '12px', fontWeight: 750, color: 'var(--ink)', display: 'block', marginBottom: '4px' }}>
                      Or Paste Image URL
                    </label>
                    <input
                      type="text"
                      placeholder="https://... or uploaded photo"
                      value={prodImage}
                      onChange={(e) => setProdImage(e.target.value)}
                      className="store-search-input"
                      style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--line)' }}
                    />
                  </div>
                </div>

                {prodImage && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <img
                      src={prodImage}
                      alt="Product preview"
                      style={{ width: '64px', height: '64px', objectFit: 'cover', borderRadius: '10px', border: '1px solid var(--line)' }}
                    />
                    <span style={{ fontSize: '11.5px', color: 'var(--muted)' }}>Photo preview ready</span>
                  </div>
                )}

                <div>
                  <label style={{ fontSize: '12px', fontWeight: 750, color: 'var(--ink)', display: 'block', marginBottom: '4px' }}>
                    Optional Highlight Badge
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Certified Virus-Free"
                    value={prodBadge}
                    onChange={(e) => setProdBadge(e.target.value)}
                    className="store-search-input"
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--line)' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: '12px', fontWeight: 750, color: 'var(--ink)', display: 'block', marginBottom: '4px' }}>
                    Product Description
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Specifications, orchard suitability, warranty, etc."
                    value={prodDesc}
                    onChange={(e) => setProdDesc(e.target.value)}
                    className="store-search-input"
                    style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid var(--line)', resize: 'vertical' }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingProduct || uploadingPhoto}
                  className="btn primary"
                  style={{ padding: '12px', fontSize: '13.5px', fontWeight: 800, borderRadius: '10px' }}
                >
                  {savingProduct
                    ? 'Saving Product…'
                    : editingProductId
                    ? '💾 Save Product Changes'
                    : '＋ Add Product to High-Density Store'}
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
