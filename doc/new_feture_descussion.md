# **Scanqivo — how to add the Rust desktop companion feature**

I understand now: **you already have two working applications**:

1. **Scanqivo** – your existing React Native Expo mobile application.
2. **Your Rust desktop application** – your existing desktop POS application.

You haven't implemented the mobile-to-desktop companion connection yet.

The uploaded `companion-protocol.md` describes exactly this feature: connecting Scanqivo to your Rust desktop POS over the shop's local Wi-Fi, so the phone can work as a wireless barcode scanner and stocktaking device.

**My recommendation is to add this as a new integration module in Scanqivo, not rebuild either application.**

## **1. What I can recover about Scanqivo**

From the previous project context, I can confirm:

- The exact app name is **Scanqivo**.
- Its intended purpose includes barcode scanning, QR generation and inventory management.
- Your preferred logo direction is a textless geometric S/barcode/scanning-brackets design using lighter greens.

I don't have enough earlier conversation details to reliably list every screen or feature you've already implemented. I'll use the uploaded protocol and your confirmation that both applications are built as the basis for the integration plan.&#x20;

## **2. What the new feature should do**

The protocol describes four main capabilities:

| Feature            | What Scanqivo does              | What Rust POS does                     |
| ------------------ | ------------------------------- | -------------------------------------- |
| Device pairing     | Scans desktop QR and connects   | Generates pairing QR                   |
| Live cart scanning | Sends scanned barcode           | Adds product to active checkout cart   |
| Product lookup     | Requests price and stock        | Returns product information            |
| Offline stocktake  | Counts items and queues batches | Reconciles stock and records movements |

These capabilities are already described in your protocol.&#x20;

companion-protocol(1).md

companion-protocol(1).md



## **3. How the two applications should communicate**

Your Rust application should remain the source of truth for POS products, prices and stock.

**Scanqivo – Android**

Camera · Scanner · Stocktake · Local queue

**Shop Wi-Fi / LAN**

HTTP API · Port 47830

**Rust Desktop POS**

Tauri · Rust API · SQLite · Checkout

The communication should work like this:

1. Rust starts a LAN server on port `47830`.
2. The desktop application generates a temporary pairing QR code.
3. Scanqivo scans the QR code and pairs with the desktop.
4. Scanqivo securely stores its device credentials.
5. The phone can now send barcode scans and stocktake batches to the desktop.

The protocol specifies a one-time six-digit pairing code, valid for 180 seconds, and a revocable 64-character hexadecimal device token.&#x20;

companion-protocol(1).md



## **4. Implementation plan — do it in this order**

I would divide the work into six phases.

### **Phase 1 — Add a POS connection module to Scanqivo**

Don't mix the Rust connection logic directly into your scanner screen.

Create a separate module:

```
src/
├── api/
│   └── posClient.ts
│
├── services/
│   └── posConnectionService.ts
│
├── storage/
│   └── posCredentialStorage.ts
│
├── context/
│   └── PosConnectionContext.tsx
│
├── hooks/
│   └── usePosConnection.ts
│
└── screens/
    └── companion/
        ├── PairDeviceScreen.tsx
        ├── ConnectionStatusScreen.tsx
        ├── LiveScanScreen.tsx
        └── StocktakeScreen.tsx
```

This keeps the existing Scanqivo functionality independent from the new POS connection.

### **Phase 2 — Implement device pairing**

[WhatsApp API Integration (2026): Node.js & AI Agents](https://images.openai.com/static-rsc-4/OwOlri1ihIbMmv9xq-9xAq2nB0Wzj0JCwlfqWPHB4c3ZjiZmcj1iwU8R3zjUmXLNz7_7R3FwFPZpjnr7fV7CMrHjlc_OD_yAS0_mM-158GItok_i0IWJPnjj4Y8opNjI1b0o7Vwe9rGSGCG9hqmounllQTtHM6m7lmbpKyWRQY0?purpose=inline)

[whapi.cloud](https://whapi.cloud/blog/whatsapp-api-integration-2026?utm_source=chatgpt.com)

Build a screen named **Connect to Desktop POS**.

It should have:

- Scan pairing QR button.
- Desktop connection status.
- Connected desktop/business information.
- Disconnect option.
- Re-pair option.

Implement these API requests:

| Request              | Purpose                                      |
| -------------------- | -------------------------------------------- |
| `GET /api/v1/health` | Check whether desktop is reachable           |
| `POST /api/v1/pair`  | Exchange pairing code for device credentials |

The QR contains the desktop URLs, business ID, pairing code and expiration time. Scanqivo should try the URLs until it finds a reachable desktop.&#x20;

companion-protocol(1).md

companion-protocol(1).md



After pairing, save the following securely using `expo-secure-store`:

```
interface CompanionConfig {
  baseUrl: string;
  deviceId: string;
  deviceToken: string;
  businessId: string;
}
```

Never save the bearer token in ordinary AsyncStorage.

### **Phase 3 — Implement live cart scanning**

[WAREVIX - Warehouse & Inventory System by TatvaSoft on Dribbble](https://images.openai.com/static-rsc-4/FJcyzH-wuWEDM5d_A5D22BEBtR8b2II81lzCnScWyhOpin6TyFHBaSr3Mqyhb-6g0jdQRzSJSB0BrcZosRc1_Q3u5tTXif6NpoMVxMx96GLbOo28VAyzIR9mEcc3StF4ttv0SaJlxv-EVpdbSHcEELZz8y_jvsyyY73cqSZIF7M?purpose=inline)

[dribbble.com](https://dribbble.com/shots/27301140-WAREVIX-Warehouse-Inventory-System?utm_source=chatgpt.com)

This is probably the most important feature.

Your existing scanner should be reusable. When the user selects **Live POS Scan**, the barcode result should be sent to Rust instead of being treated as an ordinary Scanqivo inventory lookup.

The endpoint is:

```
POST /api/v1/scans/live
Authorization: Bearer YOUR_DEVICE_TOKEN
Content-Type: application/json
```

Request:

```
{
  "barcode": "4791234567890"
}
```

Response:

```
{
  "accepted": true
}
```

On the Rust side, the barcode enters `CompanionBridge.scan_queue`. Your existing checkout view polls the queue and adds the product to the active cart.&#x20;

companion-protocol(1).md



**Important:** Keep the 1,200–1,500 ms duplicate cooldown. If the phone sends the same barcode repeatedly while it remains in the camera view, the desktop could add multiple quantities to the cart.&#x20;

companion-protocol(1).md



### **Phase 4 — Implement product and price lookup**

Add a separate mode named **POS Product Lookup**.

The workflow:

1. Scan a barcode.
2. Send it to the Rust desktop.
3. Receive product information.
4. Display product name, price and available stock.

Endpoint:

```
GET /api/v1/products/lookup?barcode=4791234567890
Authorization: Bearer YOUR_DEVICE_TOKEN
```

The response includes:

- Product variant ID.
- Product name.
- Variant name.
- Base unit.
- Selling price.
- Stock quantity.

Remember that the protocol uses scaled integer values:

```
const price = selling_price_minor / 100;
const stock = stock_quantity_scaled / 1000;
```

For example, `75000` means Rs. 750.00 and `9000` means 9 units.&#x20;

companion-protocol(1).md



### **Phase 5 — Implement offline stocktake**

[What is inventory audit? Definition, methods, checklist, and examples](https://images.openai.com/static-rsc-4/sFbgvW1tGvq9uc2JzAmFttFYlo0IrDG4rPT5vDBc4NDPldfQMNiJYv29H74rz5zlFFSCJ7QaNEPfvl8nEWjU5VtppHf6URo82l8EUbpFkbxJEn5GXbUX96cVTafjZhQ1HQApyXCZjXI7CsKREdq318IKk6mPzJ47KmzGaM4EMNM?purpose=inline)

[cleverence.com](https://www.cleverence.com/articles/for-business/what-is-inventory-audit-4729/?utm_source=chatgpt.com)

This feature lets someone walk around a shop or warehouse and count products without continuously communicating with the desktop.

The workflow:

1. Start a new stocktake session.
2. Scan a product.
3. Enter or increment the counted quantity.
4. Save the count locally.
5. Continue scanning without Wi-Fi.
6. Review the collected items.
7. Upload the completed batch when the desktop is reachable.
8. Display unmatched barcodes.

Example request:

```
POST /api/v1/stocktake
Authorization: Bearer YOUR_DEVICE_TOKEN
```

```
{
  "batch_id": "BATCH-2026-12-03-88a1",
  "items": [
    {
      "barcode_or_variant_id": "4791234567890",
      "counted_qty_scaled": 12000
    },
    {
      "barcode_or_variant_id": "8901234567890",
      "counted_qty_scaled": 2500
    }
  ]
}
```

The Rust application reconciles the counted quantities with its SQLite stock balances and records stock movements.&#x20;

companion-protocol(1).md



Use `expo-sqlite` for a persistent local stocktake queue. Give every batch a unique ID and don't delete it until the desktop confirms successful processing.

### **Phase 6 — Handle connection failures and security**

These cases are important:

| Situation                          | Scanqivo behaviour                    |
| ---------------------------------- | ------------------------------------- |
| Desktop turned off                 | Show disconnected                     |
| Phone changes Wi-Fi                | Retry health check                    |
| Desktop IP changes                 | Re-discover or re-pair                |
| Token revoked                      | Clear credentials and request pairing |
| Internet unavailable               | LAN connection can still work         |
| Wi-Fi unavailable during stocktake | Keep batch locally                    |
| Unknown barcode                    | Show unmatched product                |

The Rust application should remain responsible for token validation and revocation. If a request receives `401 Unauthorized`, clear the stored token and send the user back to pairing.&#x20;

companion-protocol(1).md

companion-protocol(1).md



## **5. How I would organize the Scanqivo user interface**

I would add a separate **Desktop POS** section instead of changing the existing main navigation.

**Scanqivo**

Connected mode

**Desktop POS**

Connected

Business: My Retail Store

192.168.1.25:47830

**Live Cart Scan**

Scan products into the desktop checkout

**Product Lookup**

Check desktop prices and stock

**Stocktake**

Count products offline

**Device Settings**

Connection, device name and pairing

## **6. What you should NOT do**

There are a few architectural decisions I would avoid:

- Don't duplicate your Rust POS product database inside Scanqivo just for the companion feature.
- Don't send every barcode to both Firestore and the desktop automatically.
- Don't create a second authentication system for the same desktop connection.
- Don't put the desktop bearer token in plain AsyncStorage.
- Don't rebuild the existing scanner if it already works reliably.
- Don't make stocktake depend on continuous Wi-Fi.

The desktop's SQLite database should remain authoritative for desktop POS stock and pricing. Scanqivo's own inventory features can continue to operate independently.

## **7. Recommended implementation milestones**

| Milestone | Deliverable                                     |
| --------- | ----------------------------------------------- |
| 1         | Health check and LAN connectivity               |
| 2         | QR pairing and secure credential storage        |
| 3         | Live barcode-to-cart integration                |
| 4         | POS product lookup                              |
| 5         | Offline stocktake and batch upload              |
| 6         | Revocation, reconnection and end-to-end testing |

I would implement and test each milestone before moving to the next. Start with pairing, because every authenticated feature depends on it.

## **8. Before changing your existing code**

I want to avoid giving you implementation instructions that conflict with your already-built Rust and Expo projects.

The most useful next step is to inspect the current project structures and identify what already exists.

**Confirm your current implementation**

1\. Scanqivo mobile application

Built and working

Partially built

Still developing

2\. Rust desktop application

Built and working

Built, but LAN API not implemented

LAN API already implemented

3\. Scanner currently used in Scanqivo

Expo Camera

VisionCamera

Other scanner

Not sure

4\. What should we implement first?

All four companion features

Pairing and live cart scanning

Pairing only, then test

Continue with Scanqivo integration

**One more thing:** If you can upload your current Scanqivo source project and the Rust desktop project (or their relevant folders), I can map the integration to your actual files and existing code rather than proposing a second architecture that duplicates what you've already built.







**** JUST FOR GET IDEA, NOT A FINAL PLAN ****