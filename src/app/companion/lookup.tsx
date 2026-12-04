import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { BarcodeScanningResult, CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { usePosCompanion } from '@/context/PosCompanionContext';
import {
  PosAuthRevokedError,
  PosNotFoundError,
  formatPosPrice,
  formatPosStock,
} from '@/services/posCompanionClient';
import { COLORS, RADIUS, SPACING } from '@/theme/colors';
import { PosLookupProduct } from '@/types/companion';

export default function PosLookupScreen() {
  const { config, lookupProduct, sendLiveScan } = usePosCompanion();
  const [permission, requestPermission] = useCameraPermissions();

  const [scannerOpen, setScannerOpen] = useState(true);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [sendingToCart, setSendingToCart] = useState(false);
  const [sendingToAdd, setSendingToAdd] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isNotFound, setIsNotFound] = useState(false);
  const [result, setResult] = useState<PosLookupProduct | null>(null);
  const [lastBarcode, setLastBarcode] = useState('');
  const lastScanRef = useRef<{ code: string; at: number }>({ code: '', at: 0 });

  const runLookup = useCallback(
    async (rawCode: string, fromCamera = false) => {
      const code = rawCode.trim();
      if (!code) return;

      const now = Date.now();
      if (
        fromCamera &&
        lastScanRef.current.code === code &&
        now - lastScanRef.current.at < 1500
      ) {
        return;
      }

      lastScanRef.current = { code, at: now };
      setQuery(code);
      setLastBarcode(code);
      setLoading(true);
      setErrorMsg(null);
      setIsNotFound(false);
      if (fromCamera) {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      try {
        const found = await lookupProduct(code);
        setResult(found);
      } catch (err) {
        setResult(null);
        const msg = (err as Error).message;
        setErrorMsg(msg);
        setIsNotFound(err instanceof PosNotFoundError);
        if (err instanceof PosAuthRevokedError) {
          Alert.alert('Scanner Revoked', msg, [
            { text: 'Re-Pair', onPress: () => router.replace('/companion/pair') },
          ]);
        }
      } finally {
        setLoading(false);
      }
    },
    [lookupProduct]
  );

  const handleBarcodeScanned = useCallback(
    (scan: BarcodeScanningResult) => {
      if (!loading && scan.data) {
        void runLookup(scan.data, true);
      }
    },
    [loading, runLookup]
  );

  const handlePushToCart = async () => {
    if (!lastBarcode) return;
    setSendingToCart(true);
    try {
      await sendLiveScan(lastBarcode);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert('Sent', `Pushed "${result?.product_name ?? lastBarcode}" to POS checkout cart.`);
    } catch (err) {
      Alert.alert('Failed', (err as Error).message);
    } finally {
      setSendingToCart(false);
    }
  };

  const handleSendForAddProduct = async () => {
    if (!lastBarcode) return;
    setSendingToAdd(true);
    try {
      await sendLiveScan(lastBarcode);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        'Sent to Desktop',
        `Sent "${lastBarcode}" to Desktop POS. If Add Product is open on Desktop, the barcode field will be filled automatically.`
      );
    } catch (err) {
      Alert.alert('Failed', (err as Error).message);
    } finally {
      setSendingToAdd(false);
    }
  };

  if (!config) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyText}>Pair with Desktop POS first to look up items.</Text>
        <TouchableOpacity style={styles.primaryBtn} onPress={() => router.replace('/companion/pair')}>
          <Text style={styles.primaryBtnText}>Pair Now</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <View style={styles.searchRow}>
        <TextInput
          style={styles.input}
          placeholder="Scan or type POS barcode..."
          placeholderTextColor={COLORS.textMuted}
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={() => void runLookup(query, false)}
        />
        <TouchableOpacity style={styles.searchBtn} onPress={() => void runLookup(query, false)}>
          <Ionicons name="search" size={20} color={COLORS.textOnPrimary} />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.camToggleBtn}
          onPress={() => setScannerOpen((p) => !p)}
        >
          <Ionicons name={scannerOpen ? 'eye-off-outline' : 'camera-outline'} size={20} color={COLORS.primaryDark} />
        </TouchableOpacity>
      </View>

      {scannerOpen ? (
        <View style={styles.camCard}>
          {!permission?.granted ? (
            <View style={styles.permBox}>
              <Text style={styles.emptyText}>Camera access lets you scan price tags directly.</Text>
              <TouchableOpacity style={styles.primaryBtn} onPress={requestPermission}>
                <Text style={styles.primaryBtnText}>Allow Camera</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.cameraBox}>
              <CameraView
                style={StyleSheet.absoluteFill}
                facing="back"
                barcodeScannerSettings={{
                  barcodeTypes: ['qr', 'ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39'],
                }}
                onBarcodeScanned={handleBarcodeScanned}
              />
              <View style={styles.frame} />
            </View>
          )}
        </View>
      ) : null}

      {loading ? (
        <View style={styles.resultCard}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Querying Desktop POS...</Text>
        </View>
      ) : errorMsg ? (
        <View style={styles.errorCard}>
          <Ionicons name="alert-circle" size={26} color={COLORS.danger} />
          <Text style={styles.errorText}>{errorMsg}</Text>
          {isNotFound && lastBarcode ? (
            <>
              <Text style={styles.notFoundHint}>
                Open the Add Product form on Desktop POS, then tap below to fill this barcode directly.
              </Text>
              <TouchableOpacity
                style={styles.addDesktopBtn}
                onPress={handleSendForAddProduct}
                disabled={sendingToAdd}
              >
                {sendingToAdd ? (
                  <ActivityIndicator size="small" color={COLORS.textOnPrimary} />
                ) : (
                  <>
                    <Ionicons name="add-circle-outline" size={19} color={COLORS.textOnPrimary} />
                    <Text style={styles.addDesktopBtnText}>Send to Desktop (Add Product)</Text>
                  </>
                )}
              </TouchableOpacity>
            </>
          ) : null}
        </View>
      ) : result ? (
        <View style={styles.resultCard}>
          <Text style={styles.productName}>{result.product_name}</Text>
          <Text style={styles.variantName}>Variant: {result.variant_name}</Text>

          <View style={styles.metricRow}>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Selling Price</Text>
              <Text style={styles.priceValue}>{formatPosPrice(result.selling_price_minor)}</Text>
            </View>
            <View style={styles.metricBox}>
              <Text style={styles.metricLabel}>Available Stock</Text>
              <Text style={styles.stockValue}>
                {formatPosStock(result.stock_quantity_scaled)} {result.base_unit}
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.pushBtn}
            onPress={handlePushToCart}
            disabled={sendingToCart}
          >
            {sendingToCart ? (
              <ActivityIndicator color={COLORS.textOnPrimary} />
            ) : (
              <>
                <Ionicons name="cart-outline" size={20} color={COLORS.textOnPrimary} />
                <Text style={styles.primaryBtnText}>Push to POS Cart</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, gap: SPACING.md },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xl, gap: SPACING.md },
  searchRow: { flexDirection: 'row', gap: 8 },
  input: {
    flex: 1,
    height: 46,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  searchBtn: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  camToggleBtn: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  camCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cameraBox: { height: 210, alignItems: 'center', justifyContent: 'center', backgroundColor: '#000' },
  frame: { width: 220, height: 120, borderWidth: 3, borderColor: COLORS.primaryMuted, borderRadius: RADIUS.md },
  permBox: { padding: SPACING.lg, alignItems: 'center', gap: SPACING.sm },
  resultCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.md,
  },
  loadingText: { textAlign: 'center', color: COLORS.textSecondary },
  errorCard: {
    backgroundColor: COLORS.dangerBg,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    gap: 8,
  },
  errorText: { color: COLORS.danger, fontSize: 14, fontWeight: '600', textAlign: 'center' },
  notFoundHint: {
    color: COLORS.textSecondary,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 17,
    marginTop: 2,
  },
  addDesktopBtn: {
    marginTop: 6,
    height: 44,
    paddingHorizontal: 18,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    alignSelf: 'stretch',
  },
  addDesktopBtnText: { color: COLORS.textOnPrimary, fontSize: 14, fontWeight: '700' },
  productName: { fontSize: 20, fontWeight: '800', color: COLORS.textPrimary },
  variantName: { fontSize: 13, color: COLORS.textSecondary },
  metricRow: { flexDirection: 'row', gap: SPACING.md },
  metricBox: {
    flex: 1,
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  metricLabel: { fontSize: 12, color: COLORS.textMuted },
  priceValue: { fontSize: 18, fontWeight: '800', color: COLORS.primary, marginTop: 4 },
  stockValue: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary, marginTop: 4 },
  pushBtn: {
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: RADIUS.md,
  },
  primaryBtnText: { color: COLORS.textOnPrimary, fontSize: 15, fontWeight: '700' },
  emptyText: { fontSize: 14, color: COLORS.textSecondary, textAlign: 'center' },
});
