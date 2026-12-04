import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  PosAuthRevokedError,
  PosNotFoundError,
  lookupPosProduct,
  pairWithPos,
  pushPosLiveScan,
  resolveReachablePosUrl,
  submitPosStocktake,
} from '@/services/posCompanionClient';
import {
  clearCompanionConfig,
  loadCompanionConfig,
  loadStocktakeDraft,
  resetStocktakeDraft,
  saveCompanionConfig,
  saveStocktakeDraft,
} from '@/storage/companionStorage';
import {
  CompanionConfig,
  PosLiveScanRecord,
  PosLookupProduct,
  PosStocktakeBatchResult,
  PosStocktakeDraft,
  PosStocktakeDraftItem,
  StocktakeMode,
  StocktakeScanFeedback,
} from '@/types/companion';

export type PosConnectionStatus = 'unpaired' | 'checking' | 'connected' | 'unreachable';

function roundQty(qty: number): number {
  return Math.max(0, Number((Number.isFinite(qty) ? qty : 0).toFixed(3)));
}

interface PosCompanionContextValue {
  config: CompanionConfig | null;
  status: PosConnectionStatus;
  initializing: boolean;
  error: string | null;
  liveHistory: PosLiveScanRecord[];
  stocktakeDraft: PosStocktakeDraft;
  refreshHealth: () => Promise<boolean>;
  pairDevice: (params: {
    urls: string[];
    pairingCode: string;
    deviceName: string;
    expectedBusinessId?: string;
  }) => Promise<void>;
  disconnectDevice: () => Promise<void>;
  sendLiveScan: (barcode: string) => Promise<void>;
  lookupProduct: (barcode: string) => Promise<PosLookupProduct>;
  addOrIncrementStocktakeItem: (
    barcode: string,
    meta?: Partial<Pick<PosLookupProduct, 'product_name' | 'variant_name' | 'base_unit'>>
  ) => Promise<StocktakeScanFeedback | null>;
  setStocktakeMode: (mode: StocktakeMode) => Promise<void>;
  setStocktakeItemQty: (barcode: string, qty: number) => Promise<void>;
  resetStocktakeItemToOne: (barcode: string) => Promise<void>;
  removeStocktakeItem: (barcode: string) => Promise<void>;
  clearStocktakeBatch: () => Promise<void>;
  refreshStocktakePosStocks: () => Promise<{ reachable: boolean }>;
  submitStocktakeBatch: () => Promise<PosStocktakeBatchResult>;
  clearError: () => void;
}

const PosCompanionContext = createContext<PosCompanionContextValue | undefined>(undefined);

export const PosCompanionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [config, setConfig] = useState<CompanionConfig | null>(null);
  const [status, setStatus] = useState<PosConnectionStatus>('unpaired');
  const [initializing, setInitializing] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [liveHistory, setLiveHistory] = useState<PosLiveScanRecord[]>([]);
  const [stocktakeDraft, setStocktakeDraft] = useState<PosStocktakeDraft>({
    batchId: '',
    mode: 'add',
    items: [],
  });
  const draftRef = useRef<PosStocktakeDraft>(stocktakeDraft);

  const clearError = useCallback(() => setError(null), []);

  const updateDraft = useCallback(
    async (updater: (prev: PosStocktakeDraft) => PosStocktakeDraft): Promise<PosStocktakeDraft> => {
      const next = updater(draftRef.current);
      draftRef.current = next;
      setStocktakeDraft(next);
      await saveStocktakeDraft(next);
      return next;
    },
    []
  );

  const handleRevoked = useCallback(async (message: string) => {
    await clearCompanionConfig();
    setConfig(null);
    setStatus('unpaired');
    setError(message);
  }, []);

  const verifyReachability = useCallback(async (cfg: CompanionConfig): Promise<boolean> => {
    setStatus('checking');
    const resolved = await resolveReachablePosUrl([cfg.baseUrl, ...cfg.candidateUrls]);
    if (!resolved) {
      setStatus('unreachable');
      return false;
    }
    if (resolved.url !== cfg.baseUrl) {
      const updated = { ...cfg, baseUrl: resolved.url };
      setConfig(updated);
      await saveCompanionConfig(updated);
    }
    setStatus('connected');
    setError(null);
    return true;
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const [savedConfig, savedDraft] = await Promise.all([
        loadCompanionConfig(),
        loadStocktakeDraft(),
      ]);
      if (!active) return;

      draftRef.current = savedDraft;
      setStocktakeDraft(savedDraft);
      if (savedConfig) {
        setConfig(savedConfig);
        await verifyReachability(savedConfig);
      } else {
        setStatus('unpaired');
      }
      setInitializing(false);
    })();
    return () => {
      active = false;
    };
  }, [verifyReachability]);

  const refreshHealth = useCallback(async (): Promise<boolean> => {
    if (!config) {
      setStatus('unpaired');
      return false;
    }
    return verifyReachability(config);
  }, [config, verifyReachability]);

  const pairDevice = useCallback(
    async (params: {
      urls: string[];
      pairingCode: string;
      deviceName: string;
      expectedBusinessId?: string;
    }) => {
      setError(null);
      const paired = await pairWithPos(params);
      await saveCompanionConfig(paired);
      setConfig(paired);
      setStatus('connected');
    },
    []
  );

  const disconnectDevice = useCallback(async () => {
    await clearCompanionConfig();
    setConfig(null);
    setLiveHistory([]);
    setStatus('unpaired');
    setError(null);
  }, []);

  const sendLiveScan = useCallback(
    async (barcode: string) => {
      if (!config) throw new Error('Desktop POS is not paired.');
      const clean = barcode.trim();
      try {
        await pushPosLiveScan(config, clean);
        setStatus('connected');
        setLiveHistory((prev) => [
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            barcode: clean,
            scannedAtMs: Date.now(),
            status: 'sent',
          },
          ...prev.slice(0, 29),
        ]);
      } catch (err) {
        if (err instanceof PosAuthRevokedError) {
          await handleRevoked(err.message);
          throw err;
        }
        const msg = (err as Error).message;
        setStatus('unreachable');
        setLiveHistory((prev) => [
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            barcode: clean,
            scannedAtMs: Date.now(),
            status: 'failed',
            error: msg,
          },
          ...prev.slice(0, 29),
        ]);
        throw err;
      }
    },
    [config, handleRevoked]
  );

  const lookupProduct = useCallback(
    async (barcode: string): Promise<PosLookupProduct> => {
      if (!config) throw new Error('Desktop POS is not paired.');
      try {
        const res = await lookupPosProduct(config, barcode);
        setStatus('connected');
        return res;
      } catch (err) {
        if (err instanceof PosAuthRevokedError) {
          await handleRevoked(err.message);
        }
        throw err;
      }
    },
    [config, handleRevoked]
  );

  const hydrateItemPosInfo = useCallback(
    async (cfg: CompanionConfig, barcode: string) => {
      try {
        const found = await lookupPosProduct(cfg, barcode);
        const posKnownStock = roundQty(found.stock_quantity_scaled / 1000);
        await updateDraft((prev) => ({
          ...prev,
          items: prev.items.map((item) =>
            item.barcode === barcode
              ? {
                  ...item,
                  productName: found.product_name,
                  variantName: found.variant_name,
                  baseUnit: found.base_unit,
                  posKnownStock,
                }
              : item
          ),
        }));
      } catch {
        // Offline or uncataloged during scan: keep local count intact without blocking
      }
    },
    [updateDraft]
  );

  const addOrIncrementStocktakeItem = useCallback(
    async (
      barcode: string,
      meta?: Partial<Pick<PosLookupProduct, 'product_name' | 'variant_name' | 'base_unit'>>
    ): Promise<StocktakeScanFeedback | null> => {
      const clean = barcode.trim();
      if (!clean) return null;
      const now = Date.now();
      const existing = draftRef.current.items.find((i) => i.barcode === clean);
      const existed = Boolean(existing);
      const previousQty = existing?.countedQty ?? 0;
      const newQty = existed ? roundQty(previousQty + 1) : 1;

      await updateDraft((prev) => {
        const idx = prev.items.findIndex((i) => i.barcode === clean);
        let nextItems = [...prev.items];
        if (idx >= 0) {
          const current = nextItems[idx];
          nextItems[idx] = {
            ...current,
            countedQty: roundQty(current.countedQty + 1),
            productName: meta?.product_name ?? current.productName,
            variantName: meta?.variant_name ?? current.variantName,
            baseUnit: meta?.base_unit ?? current.baseUnit,
            updatedAtMs: now,
          };
        } else {
          nextItems = [
            {
              barcode: clean,
              productName: meta?.product_name,
              variantName: meta?.variant_name,
              baseUnit: meta?.base_unit,
              countedQty: 1,
              updatedAtMs: now,
            },
            ...nextItems,
          ];
        }
        return { ...prev, items: nextItems };
      });

      if (config) {
        void hydrateItemPosInfo(config, clean);
      }

      return {
        barcode: clean,
        existed,
        previousQty,
        newQty,
        posKnownStock: existing?.posKnownStock,
        productName: meta?.product_name ?? existing?.productName,
      };
    },
    [config, hydrateItemPosInfo, updateDraft]
  );

  const setStocktakeMode = useCallback(
    async (mode: StocktakeMode) => {
      await updateDraft((prev) => ({ ...prev, mode }));
    },
    [updateDraft]
  );

  const setStocktakeItemQty = useCallback(
    async (barcode: string, qty: number) => {
      const safeQty = roundQty(qty);
      await updateDraft((prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item.barcode === barcode
            ? { ...item, countedQty: safeQty, updatedAtMs: Date.now() }
            : item
        ),
      }));
    },
    [updateDraft]
  );

  const resetStocktakeItemToOne = useCallback(
    async (barcode: string) => {
      await setStocktakeItemQty(barcode, 1);
    },
    [setStocktakeItemQty]
  );

  const removeStocktakeItem = useCallback(
    async (barcode: string) => {
      await updateDraft((prev) => ({
        ...prev,
        items: prev.items.filter((i) => i.barcode !== barcode),
      }));
    },
    [updateDraft]
  );

  const clearStocktakeBatch = useCallback(async () => {
    const fresh = await resetStocktakeDraft('add');
    draftRef.current = fresh;
    setStocktakeDraft(fresh);
  }, []);

  const refreshStocktakePosStocks = useCallback(async (): Promise<{ reachable: boolean }> => {
    if (!config) return { reachable: false };
    const snapshot = [...draftRef.current.items];
    if (snapshot.length === 0) return { reachable: status === 'connected' };

    let anyResponded = false;
    const updates = new Map<string, Partial<PosStocktakeDraftItem>>();

    for (const item of snapshot) {
      try {
        const found = await lookupPosProduct(config, item.barcode);
        anyResponded = true;
        updates.set(item.barcode, {
          productName: found.product_name,
          variantName: found.variant_name,
          baseUnit: found.base_unit,
          posKnownStock: roundQty(found.stock_quantity_scaled / 1000),
        });
      } catch (err) {
        if (err instanceof PosAuthRevokedError) {
          await handleRevoked(err.message);
          return { reachable: false };
        }
        if (err instanceof PosNotFoundError) {
          anyResponded = true;
        }
      }
    }

    if (updates.size > 0) {
      await updateDraft((prev) => ({
        ...prev,
        items: prev.items.map((item) => {
          const patch = updates.get(item.barcode);
          return patch ? { ...item, ...patch } : item;
        }),
      }));
    }

    if (anyResponded) {
      setStatus('connected');
    }
    return { reachable: anyResponded };
  }, [config, status, handleRevoked, updateDraft]);

  const submitStocktakeBatch = useCallback(async (): Promise<PosStocktakeBatchResult> => {
    if (!config) throw new Error('Desktop POS is not paired.');
    const current = draftRef.current;
    if (current.items.length === 0) {
      throw new Error('Stocktake batch is empty.');
    }

    try {
      let uploadItems: PosStocktakeDraftItem[] = current.items;

      if (current.mode === 'add') {
        const computed: PosStocktakeDraftItem[] = [];
        for (const item of current.items) {
          try {
            const product = await lookupPosProduct(config, item.barcode);
            const currentPosQty = roundQty(product.stock_quantity_scaled / 1000);
            computed.push({
              ...item,
              posKnownStock: currentPosQty,
              countedQty: roundQty(currentPosQty + item.countedQty),
            });
          } catch (err) {
            if (err instanceof PosAuthRevokedError) {
              throw err;
            }
            if (err instanceof PosNotFoundError) {
              // Pass through so Desktop returns unmatched_codes cleanly without failing valid items
              computed.push(item);
            } else {
              throw new Error(
                'Cannot check current POS stock over Wi-Fi before adding (+ Add mode). Reconnect to Desktop POS or switch to Replace POS Stock mode.'
              );
            }
          }
        }
        uploadItems = computed;
      }

      const result = await submitPosStocktake(config, current.batchId, uploadItems);
      setStatus('connected');
      const fresh = await resetStocktakeDraft('add');
      draftRef.current = fresh;
      setStocktakeDraft(fresh);
      return result;
    } catch (err) {
      if (err instanceof PosAuthRevokedError) {
        await handleRevoked(err.message);
      }
      throw err;
    }
  }, [config, handleRevoked]);

  const value = useMemo<PosCompanionContextValue>(
    () => ({
      config,
      status,
      initializing,
      error,
      liveHistory,
      stocktakeDraft,
      refreshHealth,
      pairDevice,
      disconnectDevice,
      sendLiveScan,
      lookupProduct,
      addOrIncrementStocktakeItem,
      setStocktakeMode,
      setStocktakeItemQty,
      resetStocktakeItemToOne,
      removeStocktakeItem,
      clearStocktakeBatch,
      refreshStocktakePosStocks,
      submitStocktakeBatch,
      clearError,
    }),
    [
      config,
      status,
      initializing,
      error,
      liveHistory,
      stocktakeDraft,
      refreshHealth,
      pairDevice,
      disconnectDevice,
      sendLiveScan,
      lookupProduct,
      addOrIncrementStocktakeItem,
      setStocktakeMode,
      setStocktakeItemQty,
      resetStocktakeItemToOne,
      removeStocktakeItem,
      clearStocktakeBatch,
      refreshStocktakePosStocks,
      submitStocktakeBatch,
      clearError,
    ]
  );

  return (
    <PosCompanionContext.Provider value={value}>{children}</PosCompanionContext.Provider>
  );
};

export function usePosCompanion(): PosCompanionContextValue {
  const ctx = useContext(PosCompanionContext);
  if (!ctx) {
    throw new Error('usePosCompanion must be used within a PosCompanionProvider');
  }
  return ctx;
}
