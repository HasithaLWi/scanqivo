import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as Network from 'expo-network';
import { isCloudNetworkError } from '@/utils/networkErrors';

export type StockBlockReason = 'offline' | 'cloud_error' | null;

interface NetworkContextValue {
  isOffline: boolean;
  cloudErrorBlocked: boolean;
  isStockBlocked: boolean;
  blockReason: StockBlockReason;
  blockTitle: string;
  blockMessage: string;
  retryNonce: number;
  reportCloudError: (err: unknown) => boolean;
  clearCloudError: () => void;
  retryConnection: () => Promise<boolean>;
}

const NetworkContext = createContext<NetworkContextValue | undefined>(undefined);

function isNetworkStateOffline(state: Network.NetworkState | null | undefined): boolean {
  if (!state) return false;
  if (state.isConnected === false) return true;
  if (state.isInternetReachable === false) return true;
  return false;
}

export const NetworkProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const hookState = Network.useNetworkState();
  const [fallbackState, setFallbackState] = useState<Network.NetworkState | null>(null);
  const [cloudErrorBlocked, setCloudErrorBlocked] = useState(false);
  const [retryNonce, setRetryNonce] = useState(0);

  useEffect(() => {
    let active = true;
    Network.getNetworkStateAsync()
      .then((state) => {
        if (active) setFallbackState(state);
      })
      .catch(() => undefined);

    const subscription = Network.addNetworkStateListener((event) => {
      setFallbackState(event);
      if (!isNetworkStateOffline(event)) {
        setCloudErrorBlocked(false);
        setRetryNonce((n) => n + 1);
      }
    });

    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  const effectiveState = hookState.isConnected !== undefined ? hookState : fallbackState;
  const isOffline = isNetworkStateOffline(effectiveState);

  const reportCloudError = useCallback((err: unknown): boolean => {
    if (!isCloudNetworkError(err)) return false;
    setCloudErrorBlocked(true);
    return true;
  }, []);

  const clearCloudError = useCallback(() => {
    setCloudErrorBlocked(false);
  }, []);

  const retryConnection = useCallback(async (): Promise<boolean> => {
    try {
      const fresh = await Network.getNetworkStateAsync();
      setFallbackState(fresh);
      const offlineNow = isNetworkStateOffline(fresh);
      if (!offlineNow) {
        setCloudErrorBlocked(false);
        setRetryNonce((n) => n + 1);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, []);

  const isStockBlocked = isOffline || cloudErrorBlocked;
  const blockReason: StockBlockReason = isOffline
    ? 'offline'
    : cloudErrorBlocked
    ? 'cloud_error'
    : null;

  const blockTitle =
    blockReason === 'offline'
      ? 'No Internet Connection'
      : 'Unable to Connect Right Now';

  const blockMessage =
    blockReason === 'offline'
      ? 'Stock Manager requires an internet connection to keep your cloud inventory synced. You can still use QR & Barcode Studio and External POS Scanner offline.'
      : 'We could not reach your cloud inventory right now. Please check your internet connection or use your offline tools below.';

  const value = useMemo<NetworkContextValue>(
    () => ({
      isOffline,
      cloudErrorBlocked,
      isStockBlocked,
      blockReason,
      blockTitle,
      blockMessage,
      retryNonce,
      reportCloudError,
      clearCloudError,
      retryConnection,
    }),
    [
      isOffline,
      cloudErrorBlocked,
      isStockBlocked,
      blockReason,
      blockTitle,
      blockMessage,
      retryNonce,
      reportCloudError,
      clearCloudError,
      retryConnection,
    ]
  );

  return <NetworkContext.Provider value={value}>{children}</NetworkContext.Provider>;
};

export function useAppNetwork(): NetworkContextValue {
  const ctx = useContext(NetworkContext);
  if (!ctx) {
    throw new Error('useAppNetwork must be used within a NetworkProvider');
  }
  return ctx;
}
