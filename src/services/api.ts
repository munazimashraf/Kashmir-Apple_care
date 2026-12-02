import {
  DiagnosisResult,
  WeatherData,
  SprayCalendarStage,
  StoreProduct,
  StoreOrder,
  AdminStats,
  Dealer,
  Expert,
} from '../types';

const API_BASE = '/api/v1';
const REMOTE_FALLBACK = 'https://kashmir-apple-care.onrender.com/api/v1';

async function fetchWithFallback<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  // 1. Try local proxied endpoint
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, options);
    if (res.ok) {
      return (await res.json()) as T;
    }
  } catch (_) {
    // Local dev server down or proxy failed, try remote fallback
  }

  // 2. Try remote fallback
  const fallbackRes = await fetch(`${REMOTE_FALLBACK}${endpoint}`, options);
  if (!fallbackRes.ok) {
    const errText = await fallbackRes.text().catch(() => 'Unknown network error');
    throw new Error(`API error (${fallbackRes.status}): ${errText}`);
  }
  return (await fallbackRes.json()) as T;
}

// -------------------------------------------------------------
// Diagnosis & AI Services
// -------------------------------------------------------------
export async function diagnoseLeafImage(
  imageBlob: Blob,
  growthStage = 'Green Tip',
  rainWithin12Hours = false,
  variety = 'Gala',
  rootType = 'M9'
): Promise<DiagnosisResult> {
  const formData = new FormData();
  formData.append('file', imageBlob, 'leaf.jpg');
  formData.append('growth_stage', growthStage);
  formData.append('rain_within_12_hours', String(rainWithin12Hours));
  formData.append('apple_variety', variety);
  formData.append('root_type', rootType);

  return fetchWithFallback<DiagnosisResult>('/diagnoses/upload', {
    method: 'POST',
    body: formData,
  });
}

// -------------------------------------------------------------
// Weather Services
// -------------------------------------------------------------
export async function fetchDistrictWeather(district = 'Shopian'): Promise<WeatherData> {
  return fetchWithFallback<WeatherData>(`/weather/forecast?district=${encodeURIComponent(district)}`);
}

export async function reverseGeocodeGPS(lat: number, lon: number): Promise<{ district: string; name: string }> {
  return fetchWithFallback<{ district: string; name: string }>(
    `/weather/reverse-geocode?latitude=${lat}&longitude=${lon}`
  );
}

// -------------------------------------------------------------
// SKUAST-K Advisory & Calendar
// -------------------------------------------------------------
export async function fetchSprayCalendar(): Promise<SprayCalendarStage[]> {
  return fetchWithFallback<SprayCalendarStage[]>('/advisory/calendar');
}

export async function fetchDealers(lat?: number, lon?: number): Promise<Dealer[]> {
  let url = '/advisory/dealers';
  if (lat !== undefined && lon !== undefined) {
    url += `?latitude=${lat}&longitude=${lon}`;
  }
  return fetchWithFallback<Dealer[]>(url);
}

export async function fetchExperts(district?: string): Promise<Expert[]> {
  let url = '/advisory/experts';
  if (district) {
    url += `?district=${encodeURIComponent(district)}`;
  }
  return fetchWithFallback<Expert[]>(url);
}

export async function calculateTankMix(chemical: string, liters: number): Promise<any> {
  return fetchWithFallback<any>(
    `/advisory/tank-calculator?chemical=${encodeURIComponent(chemical)}&water_liters=${liters}`
  );
}

// -------------------------------------------------------------
// High-Density Store Services
// -------------------------------------------------------------
export async function fetchStoreProducts(category?: string, search?: string): Promise<StoreProduct[]> {
  let url = '/store/products?';
  if (category && category !== 'all') url += `category=${encodeURIComponent(category)}&`;
  if (search) url += `search=${encodeURIComponent(search)}&`;
  return fetchWithFallback<StoreProduct[]>(url);
}

export async function placeStoreOrder(payload: {
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  district: string;
  delivery_address: string;
  payment_method: string;
  items: Array<{ product_id: string; quantity: number }>;
  notes?: string;
}): Promise<StoreOrder> {
  return fetchWithFallback<StoreOrder>('/store/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function trackStoreOrders(query: string): Promise<StoreOrder[]> {
  let url = '/store/orders/track?';
  if (query.toUpperCase().startsWith('HD-')) {
    url += `order_number=${encodeURIComponent(query.toUpperCase())}`;
  } else {
    url += `phone=${encodeURIComponent(query)}`;
  }
  return fetchWithFallback<StoreOrder[]>(url);
}

// -------------------------------------------------------------
// Admin Portal Services
// -------------------------------------------------------------
export async function adminLogin(email: string, password: string): Promise<{ access_token: string; token_type: string }> {
  return fetchWithFallback<{ access_token: string; token_type: string }>('/store/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
}

export async function fetchAdminStats(token: string): Promise<AdminStats> {
  return fetchWithFallback<AdminStats>('/store/admin/stats', {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function fetchAdminOrders(token: string, status?: string): Promise<StoreOrder[]> {
  let url = '/store/admin/orders';
  if (status && status !== 'all') url += `?status_filter=${encodeURIComponent(status)}`;
  return fetchWithFallback<StoreOrder[]>(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function updateOrderStatus(token: string, orderId: string, newStatus: string, notes?: string): Promise<StoreOrder> {
  return fetchWithFallback<StoreOrder>(`/store/admin/orders/${orderId}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status: newStatus, notes }),
  });
}

export async function createAdminProduct(token: string, product: Partial<StoreProduct>): Promise<StoreProduct> {
  return fetchWithFallback<StoreProduct>('/store/admin/products', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(product),
  });
}

export async function deleteAdminProduct(token: string, productId: string): Promise<{ status: string }> {
  return fetchWithFallback<{ status: string }>(`/store/admin/products/${productId}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
}
