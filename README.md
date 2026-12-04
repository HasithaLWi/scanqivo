# Scanqivo — Smart Barcode & QR Inventory Manager

> **Module:** ITS 2127 – Advanced Mobile Developer (AMD)  
> **Tech Stack:** React Native (Expo SDK 58), TypeScript, React Context API, Firebase Authentication, Cloud Firestore, Supabase Storage, Expo Camera

Scanqivo is a cross-platform (Android-first) mobile inventory management application that combines **real-time live barcode/QR scanning**, **QR code generation**, **full product CRUD**, **stock movement auditing**, and **cloud-synced product images**.

---

## Key Features

- **Authentication (Firebase Auth):** Registration, email/password login, password reset, persistent sessions via `AsyncStorage`, and profile management.
- **Dashboard:** Live KPIs (Total Products, Total Scans, Found Rate %, Today's Scans, Total Inventory Value), low-stock alerts, and recent scan activity.
- **Fast Live Barcode & QR Scanner (`expo-camera`):** Continuous frame scanning (no shutter button needed) with haptic feedback, torch toggle, front/back camera switch, and instant `Found` → Product Details or `Not Found` → Add Product pre-fill.
- **Product Management (CRUD):** Create, read, update, and delete products with atomic `barcodeIndex` uniqueness checks in Cloud Firestore, user-scoped category CRUD (`categories` subcollection with case-insensitive uniqueness), and live search by name or barcode.
- **Stock Movement Audit:** Stock In, Stock Out, and Exact Adjustment modal with full `stockMovements` history.
- **QR Code Generator & Sharing:** Generate `scanqivo://product/{id}` or raw barcode QR codes and export/share as PNG images.
- **Cloud Image Uploads (Supabase Storage):** Capture product photos via camera or gallery and upload to the `product-images` bucket.
- **POS External Scanner (Optional LAN Companion):** Separate, decoupled module that pairs over shop Wi-Fi (`TCP:47830`) with the Universal POS Desktop app using `expo-secure-store` credentials for Live Cart Scanning, POS Price & Stock Lookup, and Offline Warehouse Stocktake batches.

---

## Project Structure

```text
src/
├── app/                     # Expo Router file-based routes & _layout.tsx navigators
│   ├── _layout.tsx          # Root layout (SafeAreaProvider, Auth/Inventory providers, auth guard)
│   ├── (auth)/              # Auth layout & Login, Register, ForgotPassword screens
│   ├── (tabs)/              # Tabs layout & Home, History, Products, Profile tabs
│   ├── products/            # Products sub-stack layout & Details, Form, CodeGenerator, Movements
│   └── scanner.tsx          # Full-screen fast live barcode/QR scanner
├── components/
│   └── SafeBottomSheet.tsx  # Safe-area-aware bottom sheet for modals & scanner overlays
├── config/
│   ├── firebase.ts          # Firebase App, Auth (AsyncStorage), Firestore
│   └── supabase.ts          # Supabase Storage client (Firebase JWT authenticated)
├── context/
│   ├── AuthContext.tsx      # Global auth state & actions
│   └── InventoryContext.tsx # Real-time Firestore listeners & inventory actions
├── services/
│   ├── categoryService.ts   # User-scoped categories CRUD with case-insensitive uniqueness
│   ├── productService.ts    # Transactional Firestore CRUD & barcodeIndex
│   ├── historyService.ts    # Scan history & stock movement listeners/writers
│   └── storageService.ts    # Private Supabase Storage signed-URL upload & cleanup
├── theme/
│   └── colors.ts            # Emerald green & white design tokens
├── types/
│   └── models.ts            # TypeScript interfaces
└── utils/
    └── formatters.ts        # Currency (LKR) & timestamp formatters
```

---

## Setup & Installation

### 1. Prerequisites
- Node.js 20+
- Expo Go app on Android (for quick development) or EAS CLI (`npm install -g eas-cli`) for APK builds.

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your Firebase and Supabase credentials:
```bash
cp .env.example .env
```

### 4. Firebase & Supabase Setup
1. **Firebase:** Enable **Email/Password** in Firebase Authentication, create a **Cloud Firestore** database, and deploy [firestore.rules](firestore.rules).
2. **Supabase:** Create a storage bucket named `product-images` (public read or signed URLs with appropriate RLS policies).

### 5. Run the App
```bash
npx expo start
```
Scan the QR code with **Expo Go** on Android, or press `a` to launch on an Android emulator.

### 6. Build Android APK (EAS Build)
```bash
npx eas login
npx eas build -p android --profile preview
```
The `preview` profile in [eas.json](eas.json) is pre-configured with `"buildType": "apk"`.
