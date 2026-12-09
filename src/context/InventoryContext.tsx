import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { doc, collection } from 'firebase/firestore';
import { db } from '../config/firebase';
import {
  logScanHistory,
  pruneScanHistory,
  pruneStockMovements,
  subscribeToScanHistory,
  subscribeToStockMovements,
} from '../services/historyService';
import {
  adjustProductStock,
  createProduct,
  deleteProduct,
  findProductIdByBarcode,
  subscribeToProducts,
  updateProduct,
} from '../services/productService';
import { deleteProductImage, getSignedImageUrls, uploadProductImage } from '../services/storageService';
import {
  createCategory as createCategoryDoc,
  deleteCategory as deleteCategoryDoc,
  seedDefaultCategoriesIfNeeded,
  subscribeToCategories,
  updateCategory as updateCategoryDoc,
} from '../services/categoryService';
import {
  Category,
  MovementType,
  Product,
  ProductInput,
  ScanHistoryItem,
  ScanResultStatus,
  ScanType,
  StockMovement,
} from '../types/models';
import { isToday } from '../utils/formatters';
import { useAuth } from './AuthContext';
import { useAppNetwork } from './NetworkContext';
import { isCloudNetworkError, toUserFriendlyError } from '../utils/networkErrors';
import {
  getProductLimitReachedMessage,
  isProductLimitReached,
  isStockManagerApproved,
} from '../utils/accountAccess';

export interface InventoryStats {
  totalProducts: number;
  totalQuantity: number;
  totalValue: number;
  lowStockCount: number;
  totalScans: number;
  foundRate: number;
  todayScans: number;
}

interface InventoryContextValue {
  products: Product[];
  categories: Category[];
  scanHistory: ScanHistoryItem[];
  stockMovements: StockMovement[];
  loading: boolean;
  error: string | null;
  stats: InventoryStats;
  productLimit: number | null;
  limitReached: boolean;
  getProductById: (productId: string) => Product | undefined;
  addProduct: (input: ProductInput, localImageUri?: string | null) => Promise<string>;
  editProduct: (
    product: Product,
    input: ProductInput,
    newLocalImageUri?: string | null
  ) => Promise<void>;
  removeProduct: (product: Product) => Promise<void>;
  adjustStock: (
    productId: string,
    movementType: MovementType,
    amount: number,
    note: string
  ) => Promise<void>;
  addCategory: (name: string) => Promise<Category>;
  renameCategory: (category: Category, newName: string) => Promise<void>;
  removeCategory: (category: Category) => Promise<void>;
  lookupBarcode: (barcode: string) => Promise<Product | null>;
  recordScan: (payload: {
    scannedValue: string;
    scanType: ScanType;
    product: Product | null;
  }) => Promise<void>;
  pendingFormScan: { barcode: string; barcodeType: string } | null;
  setPendingFormScan: (scan: { barcode: string; barcodeType: string } | null) => void;
  clearError: () => void;
}

const InventoryContext = createContext<InventoryContextValue | undefined>(undefined);

export const InventoryProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile } = useAuth();
  const { retryNonce, reportCloudError } = useAppNetwork();
  const stockApproved = isStockManagerApproved(profile);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [scanHistory, setScanHistory] = useState<ScanHistoryItem[]>([]);
  const [stockMovements, setStockMovements] = useState<StockMovement[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingFormScan, setPendingFormScan] = useState<{
    barcode: string;
    barcodeType: string;
  } | null>(null);

  const clearError = useCallback(() => setError(null), []);

  useEffect(() => {
    if (!user || !stockApproved) {
      setProducts([]);
      setCategories([]);
      setScanHistory([]);
      setStockMovements([]);
      setLoading(false);
      return;
    }

    const handleListenerError = (err: Error, fallback: string) => {
      if (isCloudNetworkError(err)) {
        reportCloudError(err);
      }
      setError(toUserFriendlyError(err, fallback));
    };

    seedDefaultCategoriesIfNeeded(user.uid).catch((err) => {
      if (isCloudNetworkError(err)) {
        reportCloudError(err);
      }
    });

    const unsubCategories = subscribeToCategories(
      user.uid,
      setCategories,
      (err) => handleListenerError(err, 'Unable to load categories right now.')
    );

    setLoading(true);
    const unsubProducts = subscribeToProducts(
      user.uid,
      async (items) => {
        setProducts(items);
        setLoading(false);
        const paths = items
          .map((p) => p.imagePath)
          .filter((p): p is string => Boolean(p));
        if (paths.length > 0) {
          const signedMap = await getSignedImageUrls(paths);
          if (Object.keys(signedMap).length > 0) {
            setProducts((prev) =>
              prev.map((p) =>
                p.imagePath && signedMap[p.imagePath]
                  ? { ...p, imageUrl: signedMap[p.imagePath] }
                  : p
              )
            );
          }
        }
      },
      (err) => {
        handleListenerError(err, 'Unable to load your inventory right now.');
        setLoading(false);
      }
    );

    const unsubScans = subscribeToScanHistory(
      user.uid,
      setScanHistory,
      (err) => handleListenerError(err, 'Unable to load scan history right now.')
    );

    const unsubMovements = subscribeToStockMovements(
      user.uid,
      setStockMovements,
      (err) => handleListenerError(err, 'Unable to load stock movements right now.')
    );

    void pruneScanHistory(user.uid);
    void pruneStockMovements(user.uid);

    return () => {
      unsubProducts();
      unsubCategories();
      unsubScans();
      unsubMovements();
    };
  }, [user, stockApproved, retryNonce, reportCloudError]);

  const stats = useMemo<InventoryStats>(() => {
    const totalProducts = products.length;
    let totalQuantity = 0;
    let totalValue = 0;
    let lowStockCount = 0;

    for (const p of products) {
      totalQuantity += p.quantity;
      totalValue += p.quantity * p.price;
      if (p.quantity <= p.lowStockThreshold) {
        lowStockCount += 1;
      }
    }

    const totalScans = scanHistory.length;
    const foundScans = scanHistory.filter((s) => s.result === 'found').length;
    const foundRate = totalScans > 0 ? Math.round((foundScans / totalScans) * 100) : 100;
    const todayScans = scanHistory.filter((s) => isToday(s.scannedAt)).length;

    return {
      totalProducts,
      totalQuantity,
      totalValue,
      lowStockCount,
      totalScans,
      foundRate,
      todayScans,
    };
  }, [products, scanHistory]);

  const getProductById = useCallback(
    (productId: string) => products.find((p) => p.id === productId),
    [products]
  );

  const handleMutationError = useCallback(
    (err: unknown, fallback: string): Error => {
      if (isCloudNetworkError(err)) {
        reportCloudError(err);
      }
      const friendly = toUserFriendlyError(err, fallback);
      setError(friendly);
      return new Error(friendly);
    },
    [reportCloudError]
  );

  const productLimit = typeof profile?.productLimit === 'number' ? profile.productLimit : null;
  const limitReached = isProductLimitReached(profile, products.length);

  const addProduct = useCallback(
    async (input: ProductInput, localImageUri?: string | null): Promise<string> => {
      if (!user) throw new Error('Please sign in to continue.');
      if (!stockApproved) {
        throw new Error('Stock Manager access is waiting for administrator approval.');
      }
      if (isProductLimitReached(profile, products.length) && typeof profile?.productLimit === 'number') {
        throw new Error(getProductLimitReachedMessage(profile.productLimit));
      }
      setError(null);
      const newDocRef = doc(collection(db, 'users', user.uid, 'products'));
      const productId = newDocRef.id;

      let uploaded: { imageUrl: string; imagePath: string } | null = null;
      try {
        if (localImageUri) {
          uploaded = await uploadProductImage(user.uid, productId, localImageUri);
        }
        await createProduct(
          user.uid,
          {
            ...input,
            imageUrl: uploaded?.imageUrl ?? input.imageUrl ?? null,
            imagePath: uploaded?.imagePath ?? input.imagePath ?? null,
          },
          productId,
          products.length
        );
        return productId;
      } catch (err) {
        if (uploaded?.imagePath) {
          await deleteProductImage(uploaded.imagePath);
        }
        throw handleMutationError(err, 'Unable to save product right now.');
      }
    },
    [user, stockApproved, profile, products.length, handleMutationError]
  );

  const editProduct = useCallback(
    async (
      product: Product,
      input: ProductInput,
      newLocalImageUri?: string | null
    ): Promise<void> => {
      if (!user) throw new Error('Please sign in to continue.');
      setError(null);

      let imageUrl = input.imageUrl !== undefined ? input.imageUrl : product.imageUrl;
      let imagePath = input.imagePath !== undefined ? input.imagePath : product.imagePath;
      let uploadedPath: string | null = null;

      try {
        if (newLocalImageUri) {
          const uploaded = await uploadProductImage(user.uid, product.id, newLocalImageUri);
          imageUrl = uploaded.imageUrl;
          imagePath = uploaded.imagePath;
          uploadedPath = uploaded.imagePath;
        }
        await updateProduct(user.uid, product.id, product.barcode, {
          ...input,
          imageUrl,
          imagePath,
        });
        if (uploadedPath && product.imagePath && product.imagePath !== uploadedPath) {
          await deleteProductImage(product.imagePath);
        }
      } catch (err) {
        if (uploadedPath) {
          await deleteProductImage(uploadedPath);
        }
        throw handleMutationError(err, 'Unable to update product right now.');
      }
    },
    [user, handleMutationError]
  );

  const removeProduct = useCallback(
    async (product: Product): Promise<void> => {
      if (!user) throw new Error('Please sign in to continue.');
      setError(null);
      try {
        await deleteProduct(user.uid, product, products.length);
      } catch (err) {
        throw handleMutationError(err, 'Unable to delete product right now.');
      }
    },
    [user, products.length, handleMutationError]
  );

  const adjustStock = useCallback(
    async (
      productId: string,
      movementType: MovementType,
      amount: number,
      note: string
    ): Promise<void> => {
      if (!user) throw new Error('Please sign in to continue.');
      setError(null);
      try {
        await adjustProductStock(user.uid, productId, movementType, amount, note);
      } catch (err) {
        throw handleMutationError(err, 'Unable to update stock right now.');
      }
    },
    [user, handleMutationError]
  );

  const addCategory = useCallback(
    async (name: string): Promise<Category> => {
      if (!user) throw new Error('Please sign in to continue.');
      setError(null);
      try {
        return await createCategoryDoc(user.uid, name);
      } catch (err) {
        throw handleMutationError(err, 'Unable to create category right now.');
      }
    },
    [user, handleMutationError]
  );

  const renameCategory = useCallback(
    async (category: Category, newName: string): Promise<void> => {
      if (!user) throw new Error('Please sign in to continue.');
      setError(null);
      try {
        await updateCategoryDoc(user.uid, category, newName);
      } catch (err) {
        throw handleMutationError(err, 'Unable to rename category right now.');
      }
    },
    [user, handleMutationError]
  );

  const removeCategory = useCallback(
    async (category: Category): Promise<void> => {
      if (!user) throw new Error('Please sign in to continue.');
      setError(null);
      try {
        await deleteCategoryDoc(user.uid, category);
      } catch (err) {
        throw handleMutationError(err, 'Unable to delete category right now.');
      }
    },
    [user, handleMutationError]
  );

  const lookupBarcode = useCallback(
    async (barcode: string): Promise<Product | null> => {
      const trimmed = barcode.trim();
      if (!trimmed) return null;

      // Fast in-memory check first for sub-500ms UX
      if (trimmed.startsWith('scanqivo://product/')) {
        const idFromQr = trimmed.replace('scanqivo://product/', '').trim();
        const memMatch = products.find((p) => p.id === idFromQr);
        if (memMatch) return memMatch;
      }
      const memByBarcode = products.find((p) => p.barcode === trimmed);
      if (memByBarcode) return memByBarcode;

      if (!user) return null;
      try {
        const productId = await findProductIdByBarcode(user.uid, trimmed);
        if (!productId) return null;
        return products.find((p) => p.id === productId) ?? null;
      } catch (err) {
        throw handleMutationError(err, 'Unable to look up this code right now.');
      }
    },
    [products, user, handleMutationError]
  );

  const recordScan = useCallback(
    async (payload: {
      scannedValue: string;
      scanType: ScanType;
      product: Product | null;
    }): Promise<void> => {
      if (!user) return;
      const result: ScanResultStatus = payload.product ? 'found' : 'not_found';
      try {
        await logScanHistory(user.uid, {
          scannedValue: payload.scannedValue,
          scanType: payload.scanType,
          productId: payload.product?.id ?? null,
          productName: payload.product?.name ?? null,
          productImageUrl: payload.product?.imageUrl ?? null,
          result,
        });
      } catch (err) {
        if (isCloudNetworkError(err)) {
          reportCloudError(err);
        }
      }
    },
    [user, reportCloudError]
  );

  const value = useMemo<InventoryContextValue>(
    () => ({
      products,
      categories,
      scanHistory,
      stockMovements,
      loading,
      error,
      stats,
      productLimit,
      limitReached,
      getProductById,
      addProduct,
      editProduct,
      removeProduct,
      adjustStock,
      addCategory,
      renameCategory,
      removeCategory,
      lookupBarcode,
      recordScan,
      pendingFormScan,
      setPendingFormScan,
      clearError,
    }),
    [
      products,
      categories,
      scanHistory,
      stockMovements,
      loading,
      error,
      stats,
      productLimit,
      limitReached,
      getProductById,
      addProduct,
      editProduct,
      removeProduct,
      adjustStock,
      addCategory,
      renameCategory,
      removeCategory,
      lookupBarcode,
      recordScan,
      pendingFormScan,
      clearError,
    ]
  );

  return <InventoryContext.Provider value={value}>{children}</InventoryContext.Provider>;
};

export function useInventory(): InventoryContextValue {
  const ctx = useContext(InventoryContext);
  if (!ctx) {
    throw new Error('useInventory must be used within an InventoryProvider');
  }
  return ctx;
}
