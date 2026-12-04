export interface PairingQrPayload {
  v: number;
  business_id: string;
  code: string;
  urls: string[];
  exp: number;
}

export interface CompanionConfig {
  baseUrl: string;
  candidateUrls: string[];
  deviceId: string;
  deviceToken: string;
  businessId: string;
  deviceName: string;
  pairedAtMs: number;
}

export interface PosHealthResponse {
  ok: boolean;
  service: string;
  protocol: number;
  business_id: string;
}

export interface PosLookupProduct {
  product_variant_id: string;
  product_name: string;
  variant_name: string;
  base_unit: string;
  selling_price_minor: number;
  stock_quantity_scaled: number;
}

export type StocktakeMode = 'add' | 'replace';

export interface PosStocktakeDraftItem {
  barcode: string;
  productName?: string;
  variantName?: string;
  baseUnit?: string;
  countedQty: number;
  posKnownStock?: number;
  updatedAtMs: number;
}

export interface PosStocktakeDraft {
  batchId: string;
  mode: StocktakeMode;
  items: PosStocktakeDraftItem[];
}

export interface StocktakeScanFeedback {
  barcode: string;
  existed: boolean;
  previousQty: number;
  newQty: number;
  posKnownStock?: number;
  productName?: string;
}

export interface PosStocktakeBatchResult {
  reconciled_items: number;
  unmatched_codes: string[];
}

export interface PosLiveScanRecord {
  id: string;
  barcode: string;
  scannedAtMs: number;
  status: 'sent' | 'failed';
  error?: string;
}
