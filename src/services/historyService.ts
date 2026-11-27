import {
  addDoc,
  collection,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  Unsubscribe,
} from 'firebase/firestore';
import { db } from '../config/firebase';
import { ScanHistoryItem, ScanResultStatus, ScanType, StockMovement } from '../types/models';

export function subscribeToScanHistory(
  userId: string,
  onData: (items: ScanHistoryItem[]) => void,
  onError: (error: Error) => void,
  maxItems = 100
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
}

export function subscribeToStockMovements(
  userId: string,
  onData: (items: StockMovement[]) => void,
  onError: (error: Error) => void,
  maxItems = 100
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
