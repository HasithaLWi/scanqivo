import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BarcodeScanningResult, CameraType, CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeBottomSheet } from '@/components/SafeBottomSheet';
import { StockOfflineGate } from '@/components/StockOfflineGate';
import { useAuth } from '@/context/AuthContext';
import { useInventory } from '@/context/InventoryContext';
import { useAppNetwork } from '@/context/NetworkContext';
import { COLORS, RADIUS, SPACING } from '@/theme/colors';
import { ScanType } from '@/types/models';
import {
  getProductLimitReachedMessage,
  isStockManagerApproved,
} from '@/utils/accountAccess';

export default function ScannerScreen() {
  const { returnToForm } = useLocalSearchParams<{ returnToForm?: string }>();
  const isReturnToForm = returnToForm === 'true';
  const insets = useSafeAreaInsets();

  const { profile } = useAuth();
  const { lookupBarcode, recordScan, setPendingFormScan, productLimit, limitReached } =
    useInventory();
  const { isStockBlocked } = useAppNetwork();
  const stockBlocked = isStockBlocked || !isStockManagerApproved(profile);
  const [permission, requestPermission] = useCameraPermissions();

  const [torch, setTorch] = useState(false);
  const [facing, setFacing] = useState<CameraType>('back');
  const [paused, setPaused] = useState(false);
  const [notFoundCode, setNotFoundCode] = useState<{ value: string; type: string } | null>(null);
  const processingRef = useRef(false);

  const handleBarcodeScanned = useCallback(
    async (result: BarcodeScanningResult) => {
      if (processingRef.current || paused) return;
      processingRef.current = true;
      setPaused(true);

      const rawValue = result.data?.trim();
      const rawType = String(result.type || 'ean13').toLowerCase();
      if (!rawValue) {
        processingRef.current = false;
        setPaused(false);
        return;
      }

      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      if (isReturnToForm) {
        setPendingFormScan({ barcode: rawValue, barcodeType: rawType });
        router.back();
        return;
      }

      try {
        const product = await lookupBarcode(rawValue);
        const scanType: ScanType = rawType.includes('qr') ? 'qr' : 'barcode';

        await recordScan({
          scannedValue: rawValue,
          scanType,
          product,
        });

        if (product) {
          router.replace(`/products/${product.id}`);
        } else {
          setNotFoundCode({ value: rawValue, type: rawType });
        }
      } catch {
        setNotFoundCode({ value: rawValue, type: rawType });
      } finally {
        processingRef.current = false;
      }
    },
    [paused, isReturnToForm, lookupBarcode, recordScan, setPendingFormScan]
  );

  const resumeScanning = () => {
    setNotFoundCode(null);
    processingRef.current = false;
    setPaused(false);
  };

  if (stockBlocked) {
    return (
      <StockOfflineGate>
        <View />
      </StockOfflineGate>
    );
  }

  if (!permission) {
    return (
      <View style={[styles.centeredDark, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={[styles.centeredDark, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <Ionicons name="camera-outline" size={64} color={COLORS.primaryLight} />
        <Text style={styles.permTitle}>Camera Permission Required</Text>
        <Text style={styles.permSubtitle}>
          Scanqivo needs camera access to scan product barcodes and QR codes in real time.
        </Text>
        <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
          <Text style={styles.permBtnText}>Grant Camera Access</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.backLink} onPress={() => router.back()}>
          <Text style={styles.backLinkText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing={facing}
        enableTorch={torch}
        barcodeScannerSettings={{
          barcodeTypes: ['qr', 'ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39'],
        }}
        onBarcodeScanned={paused ? undefined : handleBarcodeScanned}
      />

      <View
        style={[
          styles.overlay,
          {
            paddingTop: insets.top + SPACING.md,
            paddingBottom: Math.max(insets.bottom, SPACING.md) + SPACING.sm,
          },
        ]}
      >
        <View style={styles.topBar}>
          <TouchableOpacity style={styles.roundIconBtn} onPress={() => router.back()}>
            <Ionicons name="close" size={24} color={COLORS.textOnPrimary} />
          </TouchableOpacity>
          <Text style={styles.topTitle}>Fast Live Scanner</Text>
          <TouchableOpacity
            style={styles.roundIconBtn}
            onPress={() => setTorch((prev) => !prev)}
          >
            <Ionicons
              name={torch ? 'flash' : 'flash-off'}
              size={22}
              color={torch ? '#FACC15' : COLORS.textOnPrimary}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.viewfinderContainer}>
          <View style={styles.viewfinder}>
            <View style={[styles.corner, styles.topLeft]} />
            <View style={[styles.corner, styles.topRight]} />
            <View style={[styles.corner, styles.bottomLeft]} />
            <View style={[styles.corner, styles.bottomRight]} />
          </View>
          <Text style={styles.hintText}>Place the barcode or QR code inside the frame</Text>
        </View>

        <View style={styles.bottomControls}>
          <TouchableOpacity
            style={styles.controlBtn}
            onPress={() => router.push('/products/form')}
          >
            <Ionicons name="create-outline" size={22} color={COLORS.textOnPrimary} />
          </TouchableOpacity>

          <View style={styles.liveBadge}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>{paused ? 'Paused' : 'Live Scanning'}</Text>
          </View>

          <TouchableOpacity
            style={styles.controlBtn}
            onPress={() => setFacing((prev) => (prev === 'back' ? 'front' : 'back'))}
          >
            <Ionicons name="camera-reverse-outline" size={22} color={COLORS.textOnPrimary} />
          </TouchableOpacity>
        </View>
      </View>

      {notFoundCode ? (
        <View style={styles.sheetBackdrop}>
          <SafeBottomSheet>
            <View style={styles.sheetBadge}>
              <Ionicons name="alert-circle" size={22} color={COLORS.danger} />
              <Text style={styles.sheetBadgeText}>Product Not Found</Text>
            </View>
            <Text style={styles.sheetCode}>{notFoundCode.value}</Text>
            <Text style={styles.sheetSub}>
              This code is not in your inventory yet. Would you like to register it now?
            </Text>

            <View style={styles.sheetActions}>
              <TouchableOpacity style={styles.scanAgainBtn} onPress={resumeScanning}>
                <Text style={styles.scanAgainText}>Scan Again</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.addProductBtn}
                onPress={() => {
                  if (limitReached && productLimit !== null) {
                    Alert.alert(
                      'Product Limit Reached',
                      getProductLimitReachedMessage(productLimit)
                    );
                    return;
                  }
                  router.replace({
                    pathname: '/products/form',
                    params: {
                      prefillBarcode: notFoundCode.value,
                      prefillBarcodeType: notFoundCode.type,
                    },
                  });
                }}
              >
                <Text style={styles.addProductText}>+ Add Product</Text>
              </TouchableOpacity>
            </View>
          </SafeBottomSheet>
        </View>
      ) : null}
    </View>
  );
}

const CORNER_SIZE = 28;
const CORNER_WIDTH = 4;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  centeredDark: {
    flex: 1,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
  },
  permTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.textOnPrimary,
    marginTop: SPACING.md,
  },
  permSubtitle: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: SPACING.xl,
  },
  permBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: RADIUS.full,
  },
  permBtnText: { color: COLORS.textOnPrimary, fontSize: 15, fontWeight: '700' },
  backLink: { marginTop: SPACING.lg },
  backLinkText: { color: COLORS.textMuted, fontSize: 14 },
  overlay: { flex: 1, justifyContent: 'space-between', paddingHorizontal: SPACING.lg },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  roundIconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  topTitle: {
    color: COLORS.textOnPrimary,
    fontSize: 16,
    fontWeight: '700',
    backgroundColor: 'rgba(0,0,0,0.45)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  viewfinderContainer: { alignItems: 'center' },
  viewfinder: {
    width: 260,
    height: 180,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: CORNER_SIZE,
    height: CORNER_SIZE,
    borderColor: COLORS.primaryMuted,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: CORNER_WIDTH,
    borderLeftWidth: CORNER_WIDTH,
    borderTopLeftRadius: 12,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: CORNER_WIDTH,
    borderRightWidth: CORNER_WIDTH,
    borderTopRightRadius: 12,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: CORNER_WIDTH,
    borderLeftWidth: CORNER_WIDTH,
    borderBottomLeftRadius: 12,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: CORNER_WIDTH,
    borderRightWidth: CORNER_WIDTH,
    borderBottomRightRadius: 12,
  },
  hintText: {
    color: COLORS.textOnPrimary,
    fontSize: 13,
    fontWeight: '600',
    marginTop: SPACING.lg,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  bottomControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  controlBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: RADIUS.full,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
  liveText: { color: COLORS.textOnPrimary, fontSize: 14, fontWeight: '700' },
  sheetBackdrop: {
    ...(StyleSheet.absoluteFill as object),
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'flex-end',
  },
  sheetBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: COLORS.dangerBg,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    marginBottom: SPACING.sm,
  },
  sheetBadgeText: { color: COLORS.danger, fontSize: 12, fontWeight: '700' },
  sheetCode: { fontSize: 20, fontWeight: '800', color: COLORS.textPrimary },
  sheetSub: { fontSize: 14, color: COLORS.textSecondary, marginTop: 6, marginBottom: SPACING.lg },
  sheetActions: { flexDirection: 'row', gap: 12 },
  scanAgainBtn: {
    flex: 1,
    height: 48,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanAgainText: { fontSize: 15, fontWeight: '600', color: COLORS.textPrimary },
  addProductBtn: {
    flex: 1,
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addProductText: { fontSize: 15, fontWeight: '700', color: COLORS.textOnPrimary },
});
