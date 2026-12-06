<div align="center">

<img src="assets\android-icon-foreground.png" alt="Scanqivo Logo" width="160" />

<div style="text-align: center; font-size: 40px; font-weight: bold;" >
<h1>Scanqivo</h1>
</div>
**Smart Mobile Stock Manager, QR & Barcode Studio & Wireless External POS Scanner**

*Built for **ITS 2127 – Advanced Mobile Developer (AMD)** using React Native & Expo*

[![Expo SDK 58](https://img.shields.io/badge/Expo-SDK%2058-000020?style=for-the-badge&logo=expo&logoColor=white)](https://expo.dev/)
[![React Native](https://img.shields.io/badge/React%20Native-0.88-61DAFB?style=for-the-badge&logo=react&logoColor=111111)](https://reactnative.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Expo Router](https://img.shields.io/badge/Expo%20Router-File--Based-4630EB?style=for-the-badge&logo=expo&logoColor=white)](https://docs.expo.dev/router/introduction/)
[![Firebase](https://img.shields.io/badge/Firebase-Auth%20%26%20Firestore-FFCA28?style=for-the-badge&logo=firebase&logoColor=111111)](https://firebase.google.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Private%20Storage-3ECF8E?style=for-the-badge&logo=supabase&logoColor=111111)](https://supabase.com/)
[![EAS Build](https://img.shields.io/badge/Android-EAS%20APK-16A34A?style=for-the-badge&logo=android&logoColor=white)](eas.json)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

[Overview](#overview) • [Workspaces](#three-focused-workspaces) • [Architecture](#architecture--data-flow) • [Database Schema](#database--security-design) • [Setup & Build](#setup--installation) • [POS Integration](#external-pos-integration-docs) • [Planned Improvements](#planned-future-improvements)

</div>

---

## Overview

**Scanqivo** is an Android-first cross-platform mobile inventory application engineered around **clean workspace separation**. Rather than crowding unrelated tools into a single dashboard, the app opens with a **Workspace Hub** (plus an optional *Always open Stock Manager directly* preference and quick **Service Switcher**) connecting three purpose-built modules:

1. **Scanqivo Stock Manager** *(Primary Feature)* — Full cloud-synced inventory system with instant continuous barcode/QR scanning, transactional product & category CRUD, stock movement auditing, low-stock tracking, paginated product browsing, and label QR export.
2. **QR & Barcode Studio** *(Standalone Utility)* — Independent on-device scanner/decoder and QR code generator with **Copy**, **Share PNG**, **Open Link**, and **Save to Gallery**. Never touches cloud inventory.
3. **External POS Scanner** *(Optional Local Wi-Fi Bridge)* — Decoupled local-network (`TCP:47830`) companion that turns any smartphone into a wireless barcode scanner and safe offline stocktake terminal for third-party Desktop POS software.

---

## Three Focused Workspaces

### 1. Scanqivo Stock Manager
- **Firebase Authentication (`src/app/(auth)/`):** Email/password registration, login, forgot-password email flow, persistent login via `AsyncStorage`, and editable owner profile display name.
- **Live Inventory Dashboard (`Home`):** Real-time KPIs (`Products`, `Total Scans`, `Found %`, `Today Scans`, `Inventory Value` in LKR), low-stock warning banner, quick **Scan Product** / **New QR** CTAs, and Recent Activity feed.
- **Continuous Live Scanner (`src/app/scanner.tsx`):** Frame-based `expo-camera` scanning (no shutter tap) with haptic feedback, torch & camera flip controls, `useRef` scan lock to prevent duplicate writes, direct **Found -> Product Details** navigation, and **Not Found** bottom sheet to register new codes immediately. Also supports product deep-link QRs (`scanqivo://product/{id}`).
- **Transactional Product CRUD (`src/services/productService.ts`):** Create, Read, Update, and Delete products with atomic `runTransaction` uniqueness enforcement via `barcodeIndex`.
- **Paginated Products Grid (`src/app/(tabs)/products.tsx`):** Search by product name, barcode, or category, filter by category chips, and browse cleanly with **20-item scroll pagination** (`onEndReached` + Load More footer).
- **User-Scoped Categories (`src/app/products/categories.tsx`):** Case-insensitive unique categories with default seeding and atomic `writeBatch` cascading updates/reassignment when renaming or deleting.
- **Stock Movement Auditing & 50-Record Cap (`src/services/historyService.ts`):** Supports **Stock In**, **Stock Out** (prevents negative stock), and **Exact Adjustment**. Both `scanHistory` and `stockMovements` stay capped and auto-pruned to the **latest 50 records** in Cloud Firestore and in-app views.
- **Private Cloud Photos (`src/services/storageService.ts`):** Uploads camera/gallery product photos to a private Supabase Storage bucket (`product-images`) authenticated via Firebase ID JWT (`accessToken`), refreshes 7-day signed URLs on sync, and cleans up deleted product images.
- **Product QR Generator (`src/app/products/code-generator.tsx`):** Generates `scanqivo://product/{id}`, barcode QR, or unique `SQ-...` QR labels with white quiet-zone padding, **Share PNG**, and **Save to Gallery** (`expo-media-library`).

### 2. QR & Barcode Studio (`/utility`)
- **Zero Inventory Coupling:** Runs independently on-device without reading or modifying Stock Manager products.
- **Scan & Decode:** Automatically classifies decoded payloads (`Website URL`, `App / Deep Link`, `Wi-Fi Network`, `Numeric Code`, `Text`), parses Wi-Fi `SSID` / security / password fields, and lets you **Copy Value**, **Share**, or **Open Link**.
- **Generate QR:** Presets for **Website URL**, **Custom Text**, **Wi-Fi**, and **Unique Code**, with **Copy Value**, **Share PNG**, and **Save to Gallery**.

### 3. External POS Scanner (`/companion`)
- **Local Shop Wi-Fi Bridge:** Communicates directly with a desktop POS server over LAN HTTP (`TCP:47830`), completely isolated from Firebase/Supabase.
- **Short-Lived QR & Manual Pairing (`pair.tsx`):** Scans a 180-second pairing QR payload (`v: 1, code, urls, exp`) or pairs via manual URL + 6-digit code; persists revocable Bearer tokens in **`expo-secure-store`**. Automatically clears local credentials if desktop returns `401 Unauthorized`.
- **Live Scan (`POS Cart` & `Add Product` Modes):** Streams barcodes (`POST /api/v1/scans/live`) with a `1500ms` duplicate cooldown, supporting both active checkout cart scanning and uncataloged **Add Product** form scanning.
- **Price & Stock Lookup (`lookup.tsx`):** Queries real-time desktop price (`selling_price_minor / 100`) and stock (`stock_quantity_scaled / 1000`), with one-tap **Push to POS Cart** or **Send to Desktop (Add Product)** when lookup returns `404`.
- **Safe Offline Stocktake (`stocktake.tsx`):** Queues shelf counts offline in `AsyncStorage` (`BATCH-*`), defaults to **`+ Add to POS Stock`** (queries live POS stock immediately before upload so counts safely add onto existing POS balances) alongside **`Replace POS Stock`**, highlights repeat scans with **Reset to 1**, previews final upload totals in a `SafeBottomSheet`, and uploads in chunks of 300 items.

---

## Tech Stack

| Category | Packages & Services |
| :--- | :--- |
| **Core Framework** | Expo SDK `~58.1.1`, React Native `0.88.1`, React `19.3.0`, TypeScript `~6.0.3` |
| **Routing & UI** | Expo Router `~58.0.34`, `@expo/vector-icons`, `react-native-safe-area-context` |
| **State Management** | React Context API (`AuthContext`, `InventoryContext`, `PosCompanionContext`) |
| **Cloud Backend** | Firebase Authentication (`firebase ^13.4.0`), Cloud Firestore, Firestore Security Rules |
| **Object Storage** | Supabase Storage (`@supabase/supabase-js ^2.119.2`) using Firebase JWT auth |
| **Native Device APIs** | `expo-camera`, `expo-media-library`, `expo-image-picker`, `expo-haptics`, `expo-clipboard`, `expo-sharing`, `expo-secure-store`, `expo-file-system` |
| **QR Generation** | `react-native-qrcode-svg`, `react-native-svg` |
| **Local Network Bridge** | REST/HTTP JSON protocol (`usesCleartextTraffic: true` via `expo-build-properties`) |

---

## Architecture & Data Flow

```mermaid
flowchart TD
    Root["Root Layout (Auth Guard + Providers)"] --> Auth["(auth) Login / Register / Forgot Password"]
    Root --> Hub["Workspace Hub (/) + Auto-Open Preference"]

    Hub --> Stock["Scanqivo Stock Manager (/(tabs)/home)"]
    Hub --> Studio["QR & Barcode Studio (/utility)"]
    Hub --> POS["External POS Scanner (/companion)"]

    Stock <--> InvCtx["InventoryContext (Real-time Listeners)"]
    InvCtx <--> Firebase["Firebase Auth + Cloud Firestore"]
    InvCtx <--> Supabase["Supabase Storage (Firebase JWT)"]

    Studio --> Device["On-Device Camera, Clipboard, Share & Gallery"]

    POS <--> PosCtx["PosCompanionContext (SecureStore + AsyncStorage)"]
    PosCtx <--> LAN["Desktop POS HTTP Bridge (Shop Wi-Fi :47830)"]
```

### Project Directory Structure

```text
src/
├── app/                         # Expo Router screens & layout navigators
│   ├── _layout.tsx              # SafeAreaProvider, Context providers, Stack.Protected guard
│   ├── index.tsx                # Startup Workspace Hub + auto-open preference
│   ├── scanner.tsx              # Fast continuous barcode/QR scanner
│   ├── (auth)/                  # Login, Register, Forgot Password
│   ├── (tabs)/                  # Home, History, Products (20-item pagination), Profile
│   ├── products/                # Product Details, Form, Categories, Movements, Code Generator
│   ├── utility/                 # Standalone QR & Barcode Studio
│   └── companion/               # External POS Hub, Pair, Live Scan, Lookup, Stocktake
├── components/
│   ├── AuthBrandHeader.tsx      # Auth header branding
│   ├── SafeBottomSheet.tsx      # Safe-area-aware bottom modal sheet
│   └── ServiceSwitcherSheet.tsx # Workspace switcher modal
├── config/
│   ├── firebase.ts              # Firebase App, Auth (AsyncStorage), Firestore
│   └── supabase.ts              # Supabase client injecting Firebase ID token
├── context/
│   ├── AuthContext.tsx          # Authentication & profile state
│   ├── InventoryContext.tsx     # Firestore subscriptions, stats & CRUD actions
│   └── PosCompanionContext.tsx  # External POS state, live scan queue & stocktake drafts
├── services/
│   ├── categoryService.ts       # User-scoped categories CRUD + batch updates
│   ├── historyService.ts        # 50-record capped & auto-pruned scan/movement logs
│   ├── posCompanionClient.ts    # Typed LAN HTTP bridge client
│   ├── productService.ts        # Transactional product CRUD & barcodeIndex
│   └── storageService.ts        # Private Supabase image upload, signed URLs & cleanup
├── storage/
│   ├── appPreferences.ts        # Startup hub preferences (AsyncStorage)
│   └── companionStorage.ts      # Pairing credentials (SecureStore) & offline batch storage
├── theme/
│   └── colors.ts                # Emerald & neutral UI tokens
├── types/
│   ├── companion.ts             # External POS DTOs & draft interfaces
│   └── models.ts                # Inventory & user interfaces
└── utils/
    ├── formatters.ts            # LKR currency & timestamp formatting
    └── qrShare.ts               # QR PNG export, native Share & Save to Gallery helper
```

---

## Database & Security Design

Every cloud document lives under `users/{userId}/...` and is strictly isolated by [firestore.rules](firestore.rules) (`request.auth != null && request.auth.uid == userId`):

| Collection Path | Purpose | Highlights |
| :--- | :--- | :--- |
| `users/{uid}` | Owner profile & category seed flag | Protected against client deletion (`allow delete: if false`) |
| `users/{uid}/products/{id}` | Inventory catalog | Quantity, price, threshold, category, Supabase `imagePath` |
| `users/{uid}/barcodeIndex/{key}` | Fast barcode uniqueness index | $O(1)$ scanner lookup & atomic transaction duplicate guard |
| `users/{uid}/categories/{id}` | User-defined product categories | Case-insensitive `nameLower` check & batch product sync |
| `users/{uid}/scanHistory/{id}` | Stock Manager scan audit | Auto-pruned & loaded up to the **50 newest** scans |
| `users/{uid}/stockMovements/{id}` | Stock change ledger | Records `previousQuantity` -> `newQuantity`, capped at **50** |

---

## Setup & Installation

### 1. Prerequisites
- **Node.js 20+**
- **Android Device / Emulator** with **Expo Go** *(for quick JS testing)* or **EAS CLI** for APK builds.
  > **Note:** Saving generated QRs directly to the photo gallery (`expo-media-library`) requires a built **Preview APK** or **Development Build** on Android because Expo Go restricts media-library permissions.

### 2. Install Dependencies
```powershell
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env` and add your Firebase & Supabase credentials:
```powershell
Copy-Item .env.example .env
```
Keys defined in [.env.example](.env.example):
- `EXPO_PUBLIC_FIREBASE_API_KEY`, `EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN`, `EXPO_PUBLIC_FIREBASE_PROJECT_ID`, `EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET`, `EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`, `EXPO_PUBLIC_FIREBASE_APP_ID`
- `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, `EXPO_PUBLIC_SUPABASE_BUCKET` (`product-images`)

### 4. Backend Configuration
1. **Firebase:** Enable **Email/Password** in Firebase Authentication, create a **Cloud Firestore** database, and deploy [firestore.rules](firestore.rules).
2. **Supabase:** Create a private storage bucket named `product-images` with Third-Party Auth (Firebase) RLS rules restricting access to the signed-in user's `{uid}/` folder.

### 5. Run & Verify
```powershell
npx expo start -c     # Start Metro bundler (clear cache)
npx tsc --noEmit      # TypeScript check
npx expo lint         # ESLint check
npx expo-doctor       # Expo SDK compatibility & asset checks
```

### 6. Build Installable Android APK (EAS Build)
Push `.env` variables to EAS, then run the `preview` build profile from [eas.json](eas.json):
```powershell
npx eas-cli@latest login
npx eas-cli@latest env:push preview
npx eas-cli@latest build -p android --profile preview
```
*(On Windows PowerShell with restricted script execution policies, substitute `npx.cmd` for `npx`.)*

---

## External POS Integration Docs

Third-party desktop/backend developers can connect any POS application to Scanqivo's External POS Scanner over local Wi-Fi using the documented HTTP/1.1 contract:

| Endpoint | Auth | Purpose |
| :--- | :--- | :--- |
| `GET /api/v1/health` | Public | Verifies `"service": "universal-pos-companion"` and business identity |
| `POST /api/v1/pair` | Public (6-digit code) | Exchanges 180s one-time code for revocable Bearer token |
| `GET /api/v1/products/lookup?barcode=...` | Bearer | Returns `selling_price_minor` (`× 100`) and `stock_quantity_scaled` (`× 1000`) |
| `POST /api/v1/scans/live` | Bearer | Enqueues barcode for Desktop Cart or New Product form (`200 {"accepted": true}`) |
| `POST /api/v1/stocktake` | Bearer | Idempotently reconciles offline counted stock batches (`batch_id`) |

- **Protocol Specification:** [doc/companion-protocol.md](doc/companion-protocol.md)
- **Complete SDK Implementation Guide (Java Core / Spring Boot / Jakarta EE, JavaScript/Node.js, Rust, Python):** [doc/external-pos-scanner-sdk-guide.md](doc/external-pos-scanner-sdk-guide.md)

---

## Planned Future Improvements

Planned production enhancements to scale Scanqivo from a single-owner coursework application into a multi-tenant commercial SaaS platform:

1. **Subscription Plans & Server-Enforced Storage Packages**
   - Tiered **Free** and **Pro / Storage Upgrade** plans controlling maximum products, monthly history retention, and cloud image storage quotas.
   - Managed via **RevenueCat** (Google Play Billing / Apple IAP) or **Stripe** webhooks calling a trusted backend / Firebase Cloud Function (`Firebase Admin SDK`) to update user entitlements, enforced directly by **Firestore Security Rules** and **Supabase Storage RLS** (never trusted to client code).
2. **Dedicated SaaS Web Admin Dashboard**
   - Lightweight web portal (`Next.js` + `Firebase Admin SDK`) to view registered stores, audit storage consumption, manage subscription overrides, and handle support/account moderation separately from the mobile app.
3. **Multi-Role Team Access (RBAC)**
   - Expand from single `owner` accounts (`users/{uid}`) to shared organization workspaces (`businesses/{businessId}`) supporting `Owner`, `Store Manager`, and `Cashier / Warehouse Staff` roles with granular screen and Firestore permissions.
4. **Optional Guest Mode for Free Utilities**
   - Allow using **QR & Barcode Studio** and **External POS Scanner** without signing in, keeping Firebase login required only when accessing cloud **Scanqivo Stock Manager** (plus adding an in-app **Storage Usage Meter** and self-service **Delete Account** option).
5. **Zero-Config POS Auto-Discovery (mDNS) & Thermal Label Printing**
   - Discover Desktop POS instances automatically on the shop Wi-Fi via `_universalpos._tcp.local.` even when PC LAN IP addresses change, and add Bluetooth ESC/POS / TSPL barcode label printing directly from the QR generator.
6. **Scheduled Low-Stock Alerts & Report Exports**
   - Local/push low-stock notifications (`expo-notifications`) and exportable CSV/PDF inventory valuation and stocktake reconciliation reports.

---

## License

Licensed under the [MIT License](LICENSE).
