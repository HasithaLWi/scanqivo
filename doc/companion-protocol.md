# Mobile Expo Scanner Companion — LAN Bridge & Integration Guide (`v1`)

This document explains how the desktop POS (`crates/pos-companion-api` + `crates/pos-retail::companion_service`) communicates over local shop Wi-Fi with the **React Native Expo mobile companion app**, and gives exact integration patterns & tips for adjusting the Expo side.

---

## 1. Architecture Overview

```text
+-----------------------------------+           Shop Wi-Fi LAN (TCP:47830)          +-----------------------------------+
|  React Native Expo Companion App  |  <----------------------------------------->  |  Desktop POS (Tauri + Rust Core)  |
|                                   |                                               |                                   |
|  1. QR Pair (expo-camera)         |   POST /api/v1/pair  (180s one-time code)     |  crates/pos-companion-api         |
|  2. Bearer Auth (SecureStore)     |   Authorization: Bearer <64-char-hex-token>   |    - TcpListener (0.0.0.0:47830)  |
|  3. Live Cart Scan Mode           |   POST /api/v1/scans/live                     |    - Drained by PosCheckoutView   |
|  4. Price & Stock Lookup Mode     |   GET  /api/v1/products/lookup?barcode=...    |    - Queries SQLite products/stock|
|  5. Offline Stocktake Batch Mode  |   POST /api/v1/stocktake (queued offline)     |    - Reconciles stock_movements   |
+-----------------------------------+                                               +-----------------------------------+
```

### Security & Lifecycle Design
- **Short-Lived Pairing (180s):** Clicking **Generate Pairing Code** in Desktop **Settings → Mobile Scanner** creates a random 6-digit `pairing_code` expiring in `180` seconds (`CompanionServerConfig::pairing_token_ttl_secs`). Once redeemed once via `/api/v1/pair`, it is cleared immediately.
- **Revocable Bearer Token:** Desktop generates a 32-byte (`64` hex char) CSPRNG `device_token` via `SysRng`, returns the raw token **once** to the Expo app, and stores only `SHA256("UNIVERSAL_POS_COMPANION_V1:" + token)` in SQLite `companion_devices.token_hash`.
- **Instant Revocation:** Clicking **Revoke** in Desktop **Settings → Mobile Scanner** sets `revoked_at_ms` in `companion_devices` and logs `COMPANION_REVOKED` to `audit_logs`. All further phone requests immediately receive `401 Unauthorized`.
- **Windows Firewall Note:** On the first run of **Start LAN Bridge**, Windows Defender Firewall may prompt to allow `universal-pos-desktop` on **Private Networks**. Allow it so phones on the same shop Wi-Fi can reach `http://<PC_LAN_IP>:47830`.

---

## 2. Exact HTTP/1.1 API Specification

Base URL examples returned by `discover_lan_urls(47830)`:
- LAN Wi-Fi: `http://192.168.1.25:47830`
- Local USB/ADB reverse testing: `http://127.0.0.1:47830`

All responses include `Content-Type: application/json` and CORS headers (`Access-Control-Allow-Origin: *`, `Authorization, Content-Type`).

### 2.1 Health Check *(Unauthenticated)*
**`GET /api/v1/health`**

Response (`200 OK`):
```json
{
  "ok": true,
  "service": "universal-pos-companion",
  "protocol": 1,
  "business_id": "0195..."
}
```
> **Expo Tip:** Ping `/api/v1/health` with a `2000ms` timeout when resuming the Expo app or trying fallback `urls` from the pairing QR JSON to pick the fastest reachable IP automatically.

---

### 2.2 Pair Phone *(One-Time 6-Digit Code / QR)*
When the cashier scans the Desktop QR in **Settings → Mobile Scanner**, the QR JSON text has this exact schema (`PairingTicket::qr_payload_json`):

```json
{
  "v": 1,
  "business_id": "0195...",
  "code": "482910",
  "urls": ["http://192.168.1.25:47830", "http://127.0.0.1:47830"],
  "exp": 1796201000000
}
```

**`POST /api/v1/pair`**

Request JSON:
```json
{
  "pairing_code": "482910",
  "device_name": "Warehouse Samsung A54",
  "public_key_hex": "optional-client-id-or-pubkey"
}
```

Response (`200 OK`):
```json
{
  "device_id": "0195...",
  "device_token": "8f3c...64-hex-chars",
  "business_id": "0195..."
}
```

Error Responses:
- `401 Unauthorized`: `{ "error": "invalid or expired pairing code" }`
- `400 Bad Request`: `{ "error": "companion device name cannot be empty" }`

---

### 2.3 Product & Stock Lookup *(Authenticated)*
**`GET /api/v1/products/lookup?barcode=<scanned_code>`**  
Header: `Authorization: Bearer <device_token>`

Response (`200 OK`):
```json
{
  "product_variant_id": "0195...",
  "product_name": "Ceylon Tea 500g",
  "variant_name": "Default",
  "base_unit": "pcs",
  "selling_price_minor": 75000,
  "stock_quantity_scaled": 9000
}
```
> **Formatting on Expo:**
> - **Price:** `(selling_price_minor / 100).toFixed(2)` → `Rs. 750.00` (`minor_unit_digits = 2`).
> - **Stock:** `(stock_quantity_scaled / 1000)` → `9` `pcs` or `1.250` `kg` (`QUANTITY_SCALE = 1000`).

Error Responses:
- `404 Not Found`: `{ "error": "barcode not found" }`
- `401 Unauthorized`: `{ "error": "unauthorized" }`

---

### 2.4 Push Live Barcode to POS Cart *(Authenticated)*
**`POST /api/v1/scans/live`**  
Header: `Authorization: Bearer <device_token>`

Request JSON:
```json
{
  "barcode": "4791234567890"
}
```

Response (`200 OK`):
```json
{
  "accepted": true
}
```

**How the Desktop handles it:**
1. Rust pushes `CompanionScanEvent { device_id, device_name, barcode, scanned_at_ms }` onto `CompanionBridge.scan_queue`.
2. `PosCheckoutView.svelte` polls `pollCompanionScansCmd()` every `1500ms`.
3. For each barcode received, it invokes `lookupBarcodeCmd(barcode)` (supporting regular barcodes, pack multipliers, **and** `20`–`29` scale weight/price EAN-13 barcodes!) and inserts/increments the item right in the active checkout cart.

---

### 2.5 Offline Stocktake Batch Upload *(Authenticated)*
**`POST /api/v1/stocktake`**  
Header: `Authorization: Bearer <device_token>`

Request JSON:
```json
{
  "batch_id": "BATCH-2026-12-02-88a1",
  "items": [
    { "barcode_or_variant_id": "4791234567890", "counted_qty_scaled": 12000 },
    { "barcode_or_variant_id": "8901234567890", "counted_qty_scaled": 2500 }
  ]
}
```

Response (`200 OK`):
```json
{
  "reconciled_items": 2,
  "unmatched_codes": []
}
```

**How the Desktop reconciles it:**
- Runs inside a single atomic SQLite transaction (`submit_companion_stocktake`):
  - Resolves `barcode_or_variant_id` via `barcodes` first, then `product_variants.id`. Unknown codes are returned in `unmatched_codes` rather than failing valid items.
  - Updates `stock_balances.quantity_scaled` to `counted_qty_scaled` and records the exact delta (`counted - previous`) in `stock_movements` with `movement_type = 'ADJUSTMENT'` and `reason_code = 'COMPANION_STOCKTAKE'`.
  - Records `COMPANION_STOCKTAKE` in `audit_logs` and enqueues a `sync_outbox` event with idempotency key `companion-stocktake:<batch_id>`.

---

## 3. Recommended Expo App Architecture & Adjustments Checklist

If you already have an Expo scanner project (or are adjusting one to connect here), structure your TypeScript client & screens like this:

### 3.1 Clean API Client (`src/api/posClient.ts`)
```ts
export interface PairingQrPayload {
  v: number;
  business_id: string;
  code: string;
  urls: string[];
  exp: number;
}

export interface CompanionConfig {
  baseUrl: string;
  deviceId: string;
  deviceToken: string;
  businessId: string;
}

export async function resolveReachableUrl(urls: string[]): Promise<string | null> {
  for (const url of urls) {
    try {
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), 2000);
      const res = await fetch(`${url}/api/v1/health`, { signal: controller.signal });
      clearTimeout(id);
      if (res.ok) return url;
    } catch {
      // Try next candidate URL (e.g. skip LAN IP if testing over adb reverse)
    }
  }
  return null;
}

export async function pairWithPos(qr: PairingQrPayload, deviceName: string): Promise<CompanionConfig> {
  const baseUrl = await resolveReachableUrl(qr.urls);
  if (!baseUrl) throw new Error('Desktop POS not reachable on shop Wi-Fi');

  const res = await fetch(`${baseUrl}/api/v1/pair`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      pairing_code: qr.code,
      device_name: deviceName,
      public_key_hex: 'expo-client-v1',
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? 'Pairing failed');
  return {
    baseUrl,
    deviceId: data.device_id,
    deviceToken: data.device_token,
    businessId: data.business_id,
  };
}
```

### 3.2 Essential Adjustments in Your Expo App
1. **Store Credentials Securely:** Save `CompanionConfig` (`baseUrl`, `deviceToken`, `deviceId`) in `expo-secure-store` (or `AsyncStorage` if testing in Expo Go web), and store candidate `urls` so if the shop PC switches router/IP later you can re-discover or re-pair easily.
2. **Handle `401 Unauthorized` Cleanly:** Whenever any authenticated request returns `401`, the desktop owner revoked this phone (or uninstalled). Clear stored `deviceToken` and redirect the Expo UI to the **Pair Screen**.
3. **Quantity Scaling (`x 1000`):** Never send floating-point numbers directly for `counted_qty_scaled`. Convert UI quantities using:
   ```ts
   const countedQtyScaled = Math.round(Number.parseFloat(inputQty) * 1000);
   ```
4. **Offline Stocktake Queue (`AsyncStorage` / `expo-sqlite`):**
   - Warehouse Wi-Fi often drops near metal shelves. Save stocktake batches locally with a UUID `batch_id` (`BATCH-<timestamp>-<rand>`), increment counts offline cleanly, and disable the **Clear Local Batch** step until `/api/v1/stocktake` returns `200 OK`.
   - Display `unmatched_codes` prominently in red/amber so warehouse staff can tag or fix uncataloged items.
5. **USB Cable Testing Without Shop Wi-Fi (`adb reverse`):**
   - On Android connected via USB, run:
     ```powershell
     adb reverse tcp:47830 tcp:47830
     ```
   - Because `discover_lan_urls(47830)` always includes `http://127.0.0.1:47830`, `resolveReachableUrl(qr.urls)` works even with zero router access!
6. **Barcode Scan Debounce:** Add a `1200ms`–`1500ms` per-barcode cooldown in `expo-camera`'s `onBarcodeScanned` callback so holding the camera on a label doesn't fire 15 `POST /api/v1/scans/live` calls per second (which would add quantity `15` to the POS cart!).

### 3.3 Extending Endpoints on the Rust Side Later
If you adjust the Expo app to also support **Quick Product Creation** or **Print Label Request** from mobile:
- Add routes inside `route_request(...)` in `crates/pos-companion-api/src/lib.rs` (following the exact `authorize_request(...)` pattern).
- Add matching domain functions in `crates/pos-retail/src/companion_service.rs` inside transactions with `append_audit_event` + `enqueue_outbox_event`.
