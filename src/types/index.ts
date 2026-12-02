export type AppLanguage = 'en' | 'ur' | 'ks';

export interface OrchardLocation {
  lat: number;
  lon: number;
  district: string;
  displayName: string;
  isGps?: boolean;
}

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
  disease_common?: string;
  disease_scientific?: string;
  kashmiri_name?: string;
  model?: string;
  ensemble_breakdown?: Record<string, { disease: string; confidence: number; weight: number }>;
  guardrails?: string[];
  recommendations?: RecommendationProduct[];
  cultural_practices?: string[];
  cultural_measures?: string[];
  notes?: string;
  alternatives?: DiagnosisAlternative[];
  growth_stage?: string;
  rain_within_12_hours?: boolean;
  heatmap?: {
    method?: string;
    area?: string;
    [key: string]: any;
  };
}

export interface ForecastDay {
  date: string;
  day_name?: string;
  status: 'optimal' | 'marginal' | 'no_spray';
  status_label?: string;
  icon?: string;
  temp_max: number;
  temp_min: number;
  rain_sum_mm?: number;
  rain_prob_pct?: number;
  rain_prob?: number;
  wind_max_kmh?: number;
  wind_speed?: number;
  condition?: string;
  best_hours: string;
  skuast_directive: string;
  primary_risk?: string;
  humidity?: number;
}

export interface WeatherData {
  provider?: string;
  district: string;
  name?: string;
  elevation_m?: number;
  latitude?: number;
  longitude?: number;
  rain_within_12_hours?: boolean;
  optimal_days_count?: number;
  week_summary?: string;
  updated_at?: string;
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

export interface ProductSizeVariant {
  size: string;
  price: number;
  stock_quantity?: number | null;
}

export interface StoreProduct {
  id: string;
  name: string;
  category: string;
  size: string;
  price: number;
  size_variants?: ProductSizeVariant[];
  image_url: string;
  description: string;
  stock_quantity: number;
  in_stock: boolean;
  badge?: string | null;
}

export interface CartItem {
  product: StoreProduct;
  selectedSize?: string;
  unitPrice?: number;
  quantity: number;
}

export type OrderStatus = 'received' | 'confirmed' | 'dispatched' | 'delivered' | 'cancelled';

export interface StoreOrder {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_email?: string | null;
  district: string;
  delivery_address: string;
  items: Array<{
    product_id?: string | null;
    name: string;
    category?: string | null;
    size?: string | null;
    price: number;
    quantity: number;
    image_url?: string | null;
    total: number;
  }>;
  total_amount: number;
  payment_method: string;
  status: OrderStatus;
  notes?: string | null;
  created_at: string;
}

export interface AdminStats {
  total_orders: number;
  received_orders: number;
  confirmed_orders: number;
  dispatched_orders: number;
  delivered_orders: number;
  cancelled_orders: number;
  total_revenue: number;
  total_products: number;
  in_stock_products: number;
  persistent_db?: boolean;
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
