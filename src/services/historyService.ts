import {
  addDoc,
  collection,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  startAfter,
  Unsubscribe,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { ScanHistoryItem, ScanResultStatus, ScanType, StockMovement } from '../types/models';

export const MAX_HISTORY_RECORDS = 50;

/**
 * Deletes excess documents beyond the newest `maxItems` in a user history subcollection.
 */
async function pruneCollectionToLimit(
  userId: string,
  subcollection: 'scanHistory' | 'stockMovements',
  orderField: 'scannedAt' | 'createdAt',
  maxItems = MAX_HISTORY_RECORDS
): Promise<void> {
  try {
    const colRef = collection(db, 'users', userId, subcollection);
    const keptSnap = await getDocs(
      query(colRef, orderBy(orderField, 'desc'), limit(maxItems))
    );
    if (keptSnap.docs.length < maxItems) {
      return;
    }

    const lastKept = keptSnap.docs[keptSnap.docs.length - 1];
    const excessSnap = await getDocs(
      query(colRef, orderBy(orderField, 'desc'), startAfter(lastKept))
    );
    if (excessSnap.empty) {
      return;
    }

    const CHUNK_SIZE = 450;
    for (let i = 0; i < excessSnap.docs.length; i += CHUNK_SIZE) {
      const batch = writeBatch(db);
      for (const docSnap of excessSnap.docs.slice(i, i + CHUNK_SIZE)) {
        batch.delete(docSnap.ref);
      }
      await batch.commit();
    }
  } catch (err) {
    console.warn(`Failed to prune ${subcollection}:`, (err as Error).message);
  }
}

export async function pruneScanHistory(
  userId: string,
  maxItems = MAX_HISTORY_RECORDS
): Promise<void> {
  await pruneCollectionToLimit(userId, 'scanHistory', 'scannedAt', maxItems);
}

export async function pruneStockMovements(
  userId: string,
  maxItems = MAX_HISTORY_RECORDS
): Promise<void> {
  await pruneCollectionToLimit(userId, 'stockMovements', 'createdAt', maxItems);
}

export function subscribeToScanHistory(
  userId: string,
  onData: (items: ScanHistoryItem[]) => void,
  onError: (error: Error) => void,
  maxItems = MAX_HISTORY_RECORDS
): Unsubscribe {
  const q = query(
    collection(db, 'users', userId, 'scanHistory'),
    orderBy('scannedAt', 'desc'),
    limit(maxItems)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: ScanHistoryItem[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ScanHistoryItem, 'id'>),
      }));
      onData(items);
    },
    (err) => onError(err)
  );
}

export async function logScanHistory(
  userId: string,
  payload: {
    scannedValue: string;
    scanType: ScanType;
    productId: string | null;
    productName?: string | null;
    productImageUrl?: string | null;
    result: ScanResultStatus;
  }
): Promise<void> {
  await addDoc(collection(db, 'users', userId, 'scanHistory'), {
    scannedValue: payload.scannedValue,
    scanType: payload.scanType,
    productId: payload.productId,
    productName: payload.productName ?? null,
    productImageUrl: payload.productImageUrl ?? null,
    result: payload.result,
    scannedAt: serverTimestamp(),
  });

  await pruneScanHistory(userId);
}

export function subscribeToStockMovements(
  userId: string,
  onData: (items: StockMovement[]) => void,
  onError: (error: Error) => void,
  maxItems = MAX_HISTORY_RECORDS
): Unsubscribe {
  const q = query(
    collection(db, 'users', userId, 'stockMovements'),
    orderBy('createdAt', 'desc'),
    limit(maxItems)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: StockMovement[] = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<StockMovement, 'id'>),
      }));
      onData(items);
    },
    (err) => onError(err)
  );
}
