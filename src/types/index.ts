export type AppLanguage = 'en' | 'ur' | 'ks';

export interface DiagnosisAlternative {
  disease: string;
  confidence: number;
}

export interface RecommendationProduct {
  product: string;
  type?: string;
  dosage: string;
  mixing_instructions?: string;
  phytotoxicity_warning?: string;
}

export interface DiagnosisResult {
  disease: string;
  confidence: number;
  uncertain?: boolean;
  is_plant: boolean;
  inappropriate: boolean;
  error?: string;
  model?: string;
  ensemble_breakdown?: Record<string, { disease: string; confidence: number; weight: number }>;
  guardrails?: string[];
  recommendations?: RecommendationProduct[];
  cultural_practices?: string[];
  notes?: string;
  alternatives?: DiagnosisAlternative[];
  growth_stage?: string;
  rain_within_12_hours?: boolean;
  heatmap?: {
    method: string;
    area: string;
  };
}

export interface ForecastDay {
  date: string;
  status: 'optimal' | 'marginal' | 'no_spray';
  temp_max: number;
  temp_min: number;
  rain_prob: number;
  wind_speed: number;
  condition: string;
  best_hours: string;
  skuast_directive: string;
  humidity?: number;
}

export interface WeatherData {
  district: string;
  name?: string;
  temperature?: number;
  condition?: string;
  humidity?: number;
  wind_speed?: number;
  rain_prob?: number;
  spray_window?: {
    safe_to_spray: boolean;
    reason: string;
    next_window_hours: number;
  };
  forecast_days: ForecastDay[];
}

export interface StageProduct {
  product: string;
  common_brands?: string;
  dosage_per_100l: string;
  dosage_per_1000l?: string;
  dosage_per_16l?: string;
  purpose: string;
  mixing_instructions?: string;
}

export interface StageFertilizer {
  name: string;
  dosage_per_100l: string;
  dosage_per_1000l?: string;
  dosage_per_16l?: string;
  purpose: string;
  mixing_tip?: string;
}

export interface SprayCalendarStage {
  id?: string;
  stage_id?: string;
  stage_number: number;
  stage_name: string;
  kashmiri_name: string;
  timing: string;
  tree_phenology: string;
  target_pests: string[];
  products: StageProduct[];
  fertilizers?: StageFertilizer[];
  cultural_sanitation: string[];
  precautions: string[];
}

export interface StoreProduct {
  id: string;
  name: string;
  category: string;
  size: string;
  price: number;
  image_url: string;
  description: string;
  stock_quantity: number;
  in_stock: boolean;
  badge?: string | null;
}

export interface CartItem {
  product: StoreProduct;
  quantity: number;
}

export interface StoreOrder {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_email?: string | null;
  district: string;
  delivery_address: string;
  items: Array<{
    product_id: string;
    name: string;
    size: string;
    quantity: number;
    price: number;
    total: number;
  }>;
  total_amount: number;
  payment_method: string;
  status: 'received' | 'confirmed' | 'in_transit' | 'delivered' | 'cancelled';
  notes?: string | null;
  created_at: string;
}

export interface AdminStats {
  total_orders: number;
  received: number;
  confirmed: number;
  dispatched: number;
  delivered: number;
  total_revenue: number;
}

export interface Dealer {
  name: string;
  license_no: string;
  district: string;
  tehsil: string;
  address: string;
  phone: string;
  brands: string[];
  distance_km?: number | null;
}

export interface Expert {
  id: string;
  name: string;
  role: string;
  department: string;
  district: string;
  phone: string;
  whatsapp?: string;
  display_phone: string;
  hours: string;
  languages: string[];
  is_tollfree: boolean;
}
