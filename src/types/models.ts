import { Timestamp } from 'firebase/firestore';

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: 'owner';
  photoURL: string | null;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Product {
  id: string;
  name: string;
  barcode: string;
  barcodeType: string;
  description: string;
  category: string;
  quantity: number;
  price: number;
  lowStockThreshold: number;
  imageUrl: string | null;
  imagePath?: string | null;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface ProductInput {
  name: string;
  barcode: string;
  barcodeType: string;
  description: string;
  category: string;
  quantity: number;
  price: number;
  lowStockThreshold: number;
  imageUrl?: string | null;
  imagePath?: string | null;
}

export type ScanType = 'qr' | 'barcode';
export type ScanResultStatus = 'found' | 'not_found';

export interface ScanHistoryItem {
  id: string;
  scannedValue: string;
  scanType: ScanType;
  productId: string | null;
  productName?: string | null;
  productImageUrl?: string | null;
  result: ScanResultStatus;
  scannedAt?: Timestamp;
}

export type MovementType = 'stock_in' | 'stock_out' | 'adjustment';

export interface StockMovement {
  id: string;
  productId: string;
  productName?: string;
  movementType: MovementType;
  quantity: number;
  previousQuantity: number;
  newQuantity: number;
  note: string;
  createdAt?: Timestamp;
}

export type RootStackParamList = {
  AuthStack: undefined;
  MainTabs: undefined;
  Scanner: { returnToForm?: boolean } | undefined;
  ProductDetails: { productId: string };
  ProductForm: { productId?: string; prefillBarcode?: string; prefillBarcodeType?: string } | undefined;
  CodeGenerator: { productId: string };
  StockMovements: { productId?: string } | undefined;
};

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  History: undefined;
  Products: undefined;
  Profile: undefined;
};
