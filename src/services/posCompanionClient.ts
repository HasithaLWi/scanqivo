import {
  CompanionConfig,
  PairingQrPayload,
  PosHealthResponse,
  PosLookupProduct,
  PosStocktakeBatchResult,
  PosStocktakeDraftItem,
} from '@/types/companion';

export class PosAuthRevokedError extends Error {
  constructor(message = 'This scanner was revoked by the desktop POS. Please pair again.') {
    super(message);
    this.name = 'PosAuthRevokedError';
  }
}

export class PosNotFoundError extends Error {
  constructor(message = 'Barcode not found in POS catalog.') {
    super(message);
    this.name = 'PosNotFoundError';
  }
}

function normalizeBaseUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `http://${trimmed}`;
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit = {},
  timeoutMs = 5000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...init,
      signal: controller.signal,
    });
  } catch (err) {
    if ((err as Error).name === 'AbortError') {
      throw new Error('Connection to desktop POS timed out.');
    }
    throw new Error('Desktop POS is not reachable on this Wi-Fi network.');
  } finally {
    clearTimeout(timer);
  }
}

async function parseErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const data = (await res.json()) as { error?: string };
    return data.error || fallback;
  } catch {
    return fallback;
  }
}

export function parsePairingQrPayload(raw: string): PairingQrPayload | null {
  try {
    const parsed = JSON.parse(raw.trim()) as Partial<PairingQrPayload>;
    if (
      parsed.v !== 1 ||
      typeof parsed.code !== 'string' ||
      typeof parsed.business_id !== 'string' ||
      !Array.isArray(parsed.urls) ||
      parsed.urls.length === 0
    ) {
      return null;
    }
    return {
      v: parsed.v,
      business_id: parsed.business_id,
      code: parsed.code.trim(),
      urls: parsed.urls.map(normalizeBaseUrl).filter(Boolean),
      exp: Number(parsed.exp ?? 0),
    };
  } catch {
    return null;
  }
}

export async function checkPosHealth(
  baseUrl: string,
  timeoutMs = 2000
): Promise<PosHealthResponse> {
  const normalized = normalizeBaseUrl(baseUrl);
  const res = await fetchWithTimeout(`${normalized}/api/v1/health`, {}, timeoutMs);
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'POS health check failed.'));
  }
  const data = (await res.json()) as PosHealthResponse;
  if (!data.ok || data.service !== 'universal-pos-companion') {
    throw new Error('Target is not a Universal POS companion bridge.');
  }
  return data;
}

export async function resolveReachablePosUrl(
  candidateUrls: string[]
): Promise<{ url: string; health: PosHealthResponse } | null> {
  const uniqueUrls = Array.from(
    new Set(candidateUrls.map(normalizeBaseUrl).filter(Boolean))
  );
  for (const url of uniqueUrls) {
    try {
      const health = await checkPosHealth(url, 2000);
      return { url, health };
    } catch {
      // Try next URL candidate (e.g. LAN IP vs 127.0.0.1 over adb reverse)
    }
  }
  return null;
}

export async function pairWithPos(params: {
  urls: string[];
  pairingCode: string;
  deviceName: string;
  expectedBusinessId?: string;
}): Promise<CompanionConfig> {
  const cleanCode = params.pairingCode.trim();
  const cleanDevice = params.deviceName.trim();
  if (!cleanCode) throw new Error('Pairing code is required.');
  if (!cleanDevice) throw new Error('Device name is required.');

  const resolved = await resolveReachablePosUrl(params.urls);
  if (!resolved) {
    throw new Error(
      'Desktop POS is unreachable. Make sure the LAN Bridge is running and both devices share the same Wi-Fi.'
    );
  }

  const res = await fetchWithTimeout(
    `${resolved.url}/api/v1/pair`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        pairing_code: cleanCode,
        device_name: cleanDevice,
        public_key_hex: 'scanqivo-expo-v1',
      }),
    },
    5000
  );

  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Pairing failed. Check code and try again.'));
  }

  const data = (await res.json()) as {
    device_id: string;
    device_token: string;
    business_id: string;
  };

  return {
    baseUrl: resolved.url,
    candidateUrls: Array.from(new Set([resolved.url, ...params.urls.map(normalizeBaseUrl).filter(Boolean)])),
    deviceId: data.device_id,
    deviceToken: data.device_token,
    businessId: data.business_id || params.expectedBusinessId || resolved.health.business_id,
    deviceName: cleanDevice,
    pairedAtMs: Date.now(),
  };
}

export async function lookupPosProduct(
  config: CompanionConfig,
  barcode: string
): Promise<PosLookupProduct> {
  const cleanBarcode = barcode.trim();
  const res = await fetchWithTimeout(
    `${config.baseUrl}/api/v1/products/lookup?barcode=${encodeURIComponent(cleanBarcode)}`,
    {
      headers: {
        Authorization: `Bearer ${config.deviceToken}`,
      },
    },
    5000
  );

  if (res.status === 401) throw new PosAuthRevokedError();
  if (res.status === 404) throw new PosNotFoundError(`Barcode "${cleanBarcode}" not found in POS.`);
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Failed to look up product on POS.'));
  }

  return (await res.json()) as PosLookupProduct;
}

export async function pushPosLiveScan(
  config: CompanionConfig,
  barcode: string
): Promise<void> {
  const cleanBarcode = barcode.trim();
  const res = await fetchWithTimeout(
    `${config.baseUrl}/api/v1/scans/live`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.deviceToken}`,
      },
      body: JSON.stringify({ barcode: cleanBarcode }),
    },
    4000
  );

  if (res.status === 401) throw new PosAuthRevokedError();
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, 'Failed to send barcode to POS checkout.'));
  }
}

export async function submitPosStocktake(
  config: CompanionConfig,
  batchId: string,
  items: PosStocktakeDraftItem[]
): Promise<PosStocktakeBatchResult> {
  if (items.length === 0) {
    throw new Error('Stocktake batch is empty.');
  }

  // Keep payload well inside Rust's 1 MB request cap by chunking if > 300 lines
  const CHUNK_SIZE = 300;
  let totalReconciled = 0;
  const unmatchedAll: string[] = [];

  for (let i = 0; i < items.length; i += CHUNK_SIZE) {
    const slice = items.slice(i, i + CHUNK_SIZE);
    const chunkBatchId = i === 0 ? batchId : `${batchId}-part-${Math.floor(i / CHUNK_SIZE) + 1}`;
    const res = await fetchWithTimeout(
      `${config.baseUrl}/api/v1/stocktake`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${config.deviceToken}`,
        },
        body: JSON.stringify({
          batch_id: chunkBatchId,
          items: slice.map((item) => ({
            barcode_or_variant_id: item.barcode,
            counted_qty_scaled: Math.max(0, Math.round(item.countedQty * 1000)),
          })),
        }),
      },
      10000
    );

    if (res.status === 401) throw new PosAuthRevokedError();
    if (!res.ok) {
      throw new Error(await parseErrorMessage(res, 'Stocktake upload failed.'));
    }

    const result = (await res.json()) as PosStocktakeBatchResult;
    totalReconciled += result.reconciled_items;
    unmatchedAll.push(...result.unmatched_codes);
  }

  return {
    reconciled_items: totalReconciled,
    unmatched_codes: unmatchedAll,
  };
}

export function formatPosPrice(sellingPriceMinor: number): string {
  const amount = (sellingPriceMinor || 0) / 100;
  return `Rs. ${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatPosStock(stockQuantityScaled: number): string {
  const value = (stockQuantityScaled || 0) / 1000;
  return Number.isInteger(value) ? String(value) : value.toFixed(3).replace(/\.?0+$/, '');
}
