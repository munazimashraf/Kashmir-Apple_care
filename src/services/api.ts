import {
  DiagnosisResult,
  WeatherData,
  SprayCalendarStage,
  StoreProduct,
  StoreOrder,
  AdminStats,
  Dealer,
  Expert,
  OrderStatus,
} from '../types';

const API_BASE = '/api/v1';
const REMOTE_FALLBACK = 'https://kashmir-apple-care.onrender.com/api/v1';

async function parseJsonResponse<T>(res: Response): Promise<T> {
  const contentType = (res.headers.get('content-type') || '').toLowerCase();
  if (!contentType.includes('application/json')) {
    const snippet = (await res.text().catch(() => '')).slice(0, 80).trim();
    if (snippet.startsWith('<')) {
      throw new Error(`Server returned an HTML gateway page (${res.status}). Backend may be restarting; please retry in a moment.`);
    }
    throw new Error(`Unexpected response format (${res.status}).`);
  }
  return (await res.json()) as T;
}

async function fetchWithFallback<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  // 1. Try local/same-origin API first
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, options);
    const contentType = (res.headers.get('content-type') || '').toLowerCase();

    if (res.ok && contentType.includes('application/json')) {
      return (await res.json()) as T;
    }

    // If same-origin explicitly returned an auth/validation/business JSON error (4xx), surface it directly
    if (res.status >= 400 && res.status < 500 && res.status !== 404 && contentType.includes('application/json')) {
      const errData = await res.json().catch(() => null);
      const detail = errData?.detail || errData?.message || `Request error (${res.status})`;
      throw new ApiBusinessError(typeof detail === 'string' ? detail : JSON.stringify(detail));
    }
  } catch (err: any) {
    if (err instanceof ApiBusinessError) {
      throw err;
    }
    // Network failure, 502/503 HTML proxy response, or local dev fallback -> proceed to remote backend
  }

  // 2. Try remote production backend (with one short retry for cold-start 502/503/504)
  for (let attempt = 0; attempt < 2; attempt++) {
    const fallbackRes = await fetch(`${REMOTE_FALLBACK}${endpoint}`, options);
    const ct = (fallbackRes.headers.get('content-type') || '').toLowerCase();

    if (fallbackRes.ok && ct.includes('application/json')) {
      return (await fallbackRes.json()) as T;
    }

    if ((fallbackRes.status === 502 || fallbackRes.status === 503 || fallbackRes.status === 504) && attempt === 0) {
      await new Promise((r) => setTimeout(r, 1500));
      continue;
    }

    if (!fallbackRes.ok) {
      if (ct.includes('application/json')) {
        const errData = await fallbackRes.json().catch(() => null);
        const detail = errData?.detail || errData?.message || `API error (${fallbackRes.status})`;
        throw new Error(typeof detail === 'string' ? detail : JSON.stringify(detail));
      }
      throw new Error(`Backend service is temporarily unavailable (HTTP ${fallbackRes.status}). Please retry in a few seconds.`);
    }

    return parseJsonResponse<T>(fallbackRes);
  }

  throw new Error('Backend service did not respond. Please retry in a few seconds.');
}

class ApiBusinessError extends Error {}

// -------------------------------------------------------------
// Diagnosis & AI Services
// -------------------------------------------------------------
export async function diagnoseLeafImage(
  imageBlob: Blob,
  growthStage = 'Green Tip',
  rainWithin12Hours = false,
  variety = 'Gala / Super Chief',
  rootType = 'M9 (High-Density Dwarf)'
): Promise<DiagnosisResult> {
  const formData = new FormData();
  formData.append('file', imageBlob, 'leaf.jpg');
  formData.append('growth_stage', growthStage);
  formData.append('rain_within_12_hours', String(rainWithin12Hours));
  formData.append('variety', variety);
  formData.append('root_type', rootType);

  return fetchWithFallback<DiagnosisResult>('/diagnoses/upload', {
    method: 'POST',
    body: formData,
  });
}

// -------------------------------------------------------------
// Weather & GPS Location Services
// -------------------------------------------------------------
export async function fetchDistrictWeather(
  lat = 33.7182,
  lon = 74.8322,
  district = 'Shopian'
): Promise<WeatherData> {
  return fetchWithFallback<WeatherData>(
    `/weather/spray-forecast?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}&district=${encodeURIComponent(district)}`
  );
}

export async function reverseGeocodeGPS(
  lat: number,
  lon: number
): Promise<{ district: string; name: string; short_name?: string; urdu_name?: string }> {
  return fetchWithFallback<{ district: string; name: string; short_name?: string; urdu_name?: string }>(
    `/weather/reverse-geocode?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lon)}`
  );
}

// -------------------------------------------------------------
// Advisory & Calendar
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
// High-Density Store Services (Real Database Only)
// -------------------------------------------------------------
export async function fetchStoreProducts(category?: string, search?: string): Promise<StoreProduct[]> {
  const params = new URLSearchParams();
  if (category && category !== 'All') params.set('category', category);
  if (search) params.set('search', search);
  const qs = params.toString();
  return fetchWithFallback<StoreProduct[]>(`/store/products${qs ? `?${qs}` : ''}`);
}

export async function placeStoreOrder(payload: {
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  district: string;
  delivery_address: string;
  payment_method: string;
  items: Array<{
    product_id?: string | null;
    name: string;
    category?: string;
    size?: string;
    price: number;
    quantity: number;
    image_url?: string;
    total: number;
  }>;
  notes?: string;
}): Promise<StoreOrder> {
  return fetchWithFallback<StoreOrder>('/store/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export async function trackStoreOrders(query: string): Promise<StoreOrder[]> {
  const trimmed = query.trim();
  const params = new URLSearchParams();
  if (trimmed.toUpperCase().startsWith('HD-')) {
    params.set('order_number', trimmed.toUpperCase());
  } else {
    params.set('phone', trimmed);
  }
  return fetchWithFallback<StoreOrder[]>(`/store/orders/track?${params.toString()}`);
}

// -------------------------------------------------------------
// Admin Portal Services (Real Database & JWT Auth Only)
// -------------------------------------------------------------
export async function adminLogin(
  email: string,
  password: string
): Promise<{ access_token: string; token_type: string; email: string }> {
  return fetchWithFallback<{ access_token: string; token_type: string; email: string }>('/store/admin/login', {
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
  const params = new URLSearchParams();
  if (status && status !== 'all') params.set('status', status);
  const qs = params.toString();
  return fetchWithFallback<StoreOrder[]>(`/store/admin/orders${qs ? `?${qs}` : ''}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
}

export async function updateOrderStatus(
  token: string,
  orderId: string,
  newStatus: OrderStatus,
  notes?: string
): Promise<StoreOrder> {
  return fetchWithFallback<StoreOrder>(`/store/admin/orders/${orderId}/status`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status: newStatus, notes }),
  });
}

export async function uploadAdminProductPhoto(
  token: string,
  file: File
): Promise<{ url: string; filename: string }> {
  const formData = new FormData();
  formData.append('file', file);
  return fetchWithFallback<{ url: string; filename: string }>('/store/admin/products/upload-photo', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
}

export async function createAdminProduct(
  token: string,
  product: Omit<StoreProduct, 'id'>
): Promise<StoreProduct> {
  return fetchWithFallback<StoreProduct>('/store/admin/products', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(product),
  });
}

export async function updateAdminProduct(
  token: string,
  productId: string,
  product: Partial<Omit<StoreProduct, 'id'>>
): Promise<StoreProduct> {
  return fetchWithFallback<StoreProduct>(`/store/admin/products/${productId}`, {
    method: 'PUT',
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
