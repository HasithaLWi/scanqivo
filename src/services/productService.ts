import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  Unsubscribe,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { MovementType, Product, ProductInput, UserProfile } from '../types/models';
import { getProductLimitReachedMessage } from '../utils/accountAccess';
import { pruneStockMovements } from './historyService';
import { deleteProductImage } from './storageService';

/**
 * Normalizes a barcode string into a safe Firestore document ID for barcodeIndex.
 */
export function toBarcodeKey(barcode: string): string {
  return encodeURIComponent(barcode.trim());
}

/**
 * Subscribes to the current user's products ordered by most recently updated.
 */
export function subscribeToProducts(
  userId: string,
  onData: (products: Product[]) => void,
  onError: (error: Error) => void
): Unsubscribe {
  const q = query(
    collection(db, 'users', userId, 'products'),
    orderBy('updatedAt', 'desc')
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: Product[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Product, 'id'>),
      }));
      onData(items);
    },
    (err) => onError(err)
  );
}

/**
 * Creates a product and its barcodeIndex entry atomically, preventing duplicate barcodes
 * and enforcing account approval and product limits.
 */
export async function createProduct(
  userId: string,
  input: ProductInput,
  preGeneratedId?: string,
  knownProductCount = 0
): Promise<string> {
  const trimmedBarcode = input.barcode.trim();
  const userRef = doc(db, 'users', userId);
  const productRef = preGeneratedId
    ? doc(db, 'users', userId, 'products', preGeneratedId)
    : doc(collection(db, 'users', userId, 'products'));
  const barcodeRef = doc(db, 'users', userId, 'barcodeIndex', toBarcodeKey(trimmedBarcode));

  await runTransaction(db, async (tx) => {
    const userSnap = await tx.get(userRef);
    const existingBarcode = trimmedBarcode ? await tx.get(barcodeRef) : null;

    if (!userSnap.exists()) {
      throw new Error('Your account is no longer active. Please contact your administrator.');
    }

    const userData = userSnap.data() as Partial<UserProfile>;
    if (userData.status === 'suspended') {
      throw new Error('Your account has been suspended. Please contact your administrator.');
    }
    if (userData.stockAccess !== 'approved') {
      throw new Error('Stock Manager access is waiting for administrator approval.');
    }

    const currentCount =
      typeof userData.productCount === 'number'
        ? userData.productCount
        : Math.max(0, knownProductCount);
    if (typeof userData.productLimit === 'number' && currentCount >= userData.productLimit) {
      throw new Error(getProductLimitReachedMessage(userData.productLimit));
    }

    if (existingBarcode?.exists()) {
      throw new Error(`A product with barcode "${trimmedBarcode}" already exists.`);
    }

    if (trimmedBarcode) {
      tx.set(barcodeRef, {
        productId: productRef.id,
        createdAt: serverTimestamp(),
      });
    }

    tx.set(productRef, {
      name: input.name.trim(),
      barcode: trimmedBarcode,
      barcodeType: input.barcodeType || 'ean13',
      description: input.description.trim(),
      category: input.category.trim() || 'General',
      quantity: Math.max(0, Math.floor(input.quantity)),
      price: Math.max(0, Number(input.price)),
      lowStockThreshold: Math.max(0, Math.floor(input.lowStockThreshold)),
      imageUrl: input.imageUrl ?? null,
      imagePath: input.imagePath ?? null,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    if (input.quantity > 0) {
      const movementRef = doc(collection(db, 'users', userId, 'stockMovements'));
      tx.set(movementRef, {
        productId: productRef.id,
        productName: input.name.trim(),
        movementType: 'stock_in' as MovementType,
        quantity: Math.floor(input.quantity),
        previousQuantity: 0,
        newQuantity: Math.floor(input.quantity),
        note: 'Initial stock',
        createdAt: serverTimestamp(),
      });
    }

    tx.update(userRef, {
      productCount: currentCount + 1,
      updatedAt: serverTimestamp(),
    });
  });

  if (input.quantity > 0) {
    await pruneStockMovements(userId);
  }

  return productRef.id;
}

/**
 * Updates an existing product and maintains barcodeIndex uniqueness if barcode changed.
 */
export async function updateProduct(
  userId: string,
  productId: string,
  previousBarcode: string,
  input: ProductInput
): Promise<void> {
  const trimmedBarcode = input.barcode.trim();
  const prevTrimmed = previousBarcode.trim();
  const productRef = doc(db, 'users', userId, 'products', productId);

  await runTransaction(db, async (tx) => {
    if (trimmedBarcode !== prevTrimmed) {
      if (trimmedBarcode) {
        const newBarcodeRef = doc(db, 'users', userId, 'barcodeIndex', toBarcodeKey(trimmedBarcode));
        const existing = await tx.get(newBarcodeRef);
        if (existing.exists() && existing.data()?.productId !== productId) {
          throw new Error(`Barcode "${trimmedBarcode}" is already assigned to another product.`);
        }
        tx.set(newBarcodeRef, {
          productId,
          createdAt: serverTimestamp(),
        });
      }

      if (prevTrimmed) {
        const oldBarcodeRef = doc(db, 'users', userId, 'barcodeIndex', toBarcodeKey(prevTrimmed));
        tx.delete(oldBarcodeRef);
      }
    }

    tx.update(productRef, {
      name: input.name.trim(),
      barcode: trimmedBarcode,
      barcodeType: input.barcodeType || 'ean13',
      description: input.description.trim(),
      category: input.category.trim() || 'General',
      quantity: Math.max(0, Math.floor(input.quantity)),
      price: Math.max(0, Number(input.price)),
      lowStockThreshold: Math.max(0, Math.floor(input.lowStockThreshold)),
      imageUrl: input.imageUrl ?? null,
      imagePath: input.imagePath ?? null,
      updatedAt: serverTimestamp(),
    });
  });
}

/**
 * Deletes a product, removes its barcodeIndex entry, updates productCount, and cleans up its image.
 */
export async function deleteProduct(
  userId: string,
  product: Product,
  knownProductCount = 0
): Promise<void> {
  const userRef = doc(db, 'users', userId);
  const productRef = doc(db, 'users', userId, 'products', product.id);

  await runTransaction(db, async (tx) => {
    const userSnap = await tx.get(userRef);
    tx.delete(productRef);
    if (product.barcode?.trim()) {
      const barcodeRef = doc(db, 'users', userId, 'barcodeIndex', toBarcodeKey(product.barcode));
      tx.delete(barcodeRef);
    }
    if (userSnap.exists()) {
      const userData = userSnap.data() as Partial<UserProfile>;
      const prevCount =
        typeof userData.productCount === 'number'
          ? userData.productCount
          : Math.max(1, knownProductCount);
      tx.update(userRef, {
        productCount: Math.max(0, prevCount - 1),
        updatedAt: serverTimestamp(),
      });
    }
  });

  await deleteProductImage(product.imagePath);
}

/**
 * Adjusts product stock quantity atomically and records a stock movement audit entry.
 */
export async function adjustProductStock(
  userId: string,
  productId: string,
  movementType: MovementType,
  amount: number,
  note: string
): Promise<void> {
  const productRef = doc(db, 'users', userId, 'products', productId);
  const movementRef = doc(collection(db, 'users', userId, 'stockMovements'));

  await runTransaction(db, async (tx) => {
    const snap = await tx.get(productRef);
    if (!snap.exists()) {
      throw new Error('Product not found.');
    }

    const data = snap.data() as Omit<Product, 'id'>;
    const prevQty = data.quantity ?? 0;
    const cleanAmount = Math.max(0, Math.floor(amount));

    let newQty = prevQty;
    if (movementType === 'stock_in') {
      newQty = prevQty + cleanAmount;
    } else if (movementType === 'stock_out') {
      if (cleanAmount > prevQty) {
        throw new Error(`Cannot remove ${cleanAmount} units; only ${prevQty} in stock.`);
      }
      newQty = prevQty - cleanAmount;
    } else {
      newQty = cleanAmount;
    }

    tx.update(productRef, {
      quantity: newQty,
      updatedAt: serverTimestamp(),
    });

    tx.set(movementRef, {
      productId,
      productName: data.name,
      movementType,
      quantity: Math.abs(newQty - prevQty),
      previousQuantity: prevQty,
      newQuantity: newQty,
      note: note.trim() || movementType.replace('_', ' '),
      createdAt: serverTimestamp(),
    });
  });

  await pruneStockMovements(userId);
}

/**
 * Looks up a product ID by barcode using the fast barcodeIndex document.
 */
export async function findProductIdByBarcode(
  userId: string,
  barcode: string
): Promise<string | null> {
  const trimmed = barcode.trim();
  if (!trimmed) return null;

  // Support Scanqivo QR deep-link format: scanqivo://product/{productId}
  if (trimmed.startsWith('scanqivo://product/')) {
    const idFromQr = trimmed.replace('scanqivo://product/', '').trim();
    if (idFromQr) {
      const prodSnap = await getDoc(doc(db, 'users', userId, 'products', idFromQr));
      if (prodSnap.exists()) return prodSnap.id;
    }
  }

  const indexSnap = await getDoc(
    doc(db, 'users', userId, 'barcodeIndex', toBarcodeKey(trimmed))
  );
  if (indexSnap.exists()) {
    return (indexSnap.data()?.productId as string) ?? null;
  }

  return null;
}
