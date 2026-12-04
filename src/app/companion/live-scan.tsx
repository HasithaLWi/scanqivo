import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BarcodeScanningResult, CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { usePosCompanion } from '@/context/PosCompanionContext';
import { PosAuthRevokedError } from '@/services/posCompanionClient';
import { COLORS, RADIUS, SPACING } from '@/theme/colors';

const SCAN_COOLDOWN_MS = 1500;
type ScanTargetMode = 'cart' | 'add';

export default function LivePosScanScreen() {
  const insets = useSafeAreaInsets();
  const { intent } = useLocalSearchParams<{ intent?: string }>();
  const { config, status, liveHistory, sendLiveScan } = usePosCompanion();
  const [permission, requestPermission] = useCameraPermissions();

  const defaultMode: ScanTargetMode = intent === 'add' ? 'add' : 'cart';
  const [modeOverride, setModeOverride] = useState<{
    forIntent: string | undefined;
    mode: ScanTargetMode;
  } | null>(null);
  const targetMode: ScanTargetMode =
    modeOverride && modeOverride.forIntent === intent ? modeOverride.mode : defaultMode;
  const setTargetMode = (mode: ScanTargetMode) =>
    setModeOverride({ forIntent: intent, mode });

  const [torch, setTorch] = useState(false);
  const [manualBarcode, setManualBarcode] = useState('');
  const [banner, setBanner] = useState<{ text: string; ok: boolean } | null>(null);
  const lastScanRef = useRef<{ code: string; at: number }>({ code: '', at: 0 });
  const sendingRef = useRef(false);

  const dispatchBarcode = useCallback(
    async (rawCode: string, fromCamera = false) => {
      const code = rawCode.trim();
      if (!code) return;

      const now = Date.now();
      if (
        fromCamera &&
        lastScanRef.current.code === code &&
        now - lastScanRef.current.at < SCAN_COOLDOWN_MS
      ) {
        return;
      }
      if (sendingRef.current) return;

      lastScanRef.current = { code, at: now };
      sendingRef.current = true;
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      try {
        await sendLiveScan(code);
        setBanner({
          text:
            targetMode === 'add'
              ? `Sent to Add Product: ${code}`
              : `Sent to POS Cart: ${code}`,
          ok: true,
        });
      } catch (err) {
        const msg = (err as Error).message;
        setBanner({ text: msg, ok: false });
        if (err instanceof PosAuthRevokedError) {
          Alert.alert('Scanner Revoked', msg, [
            { text: 'Re-Pair', onPress: () => router.replace('/companion/pair') },
          ]);
        }
      } finally {
        sendingRef.current = false;
      }
    },
    [sendLiveScan, targetMode]
  );

  const handleCameraScan = useCallback(
    (result: BarcodeScanningResult) => {
      if (result.data) {
        void dispatchBarcode(result.data, true);
      }
    },
    [dispatchBarcode]
  );

  if (!config) {
    return (
      <View style={[styles.centeredDark, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <Ionicons name="link-outline" size={56} color={COLORS.primaryLight} />
        <Text style={styles.permTitle}>Desktop POS Not Paired</Text>
        <TouchableOpacity style={styles.permBtn} onPress={() => router.replace('/companion/pair')}>
          <Text style={styles.permBtnText}>Pair Now</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!permission) {
    return (
      <View style={styles.centeredDark}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={[styles.centeredDark, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
        <Ionicons name="camera-outline" size={56} color={COLORS.primaryLight} />
        <Text style={styles.permTitle}>Camera Permission Required</Text>
        <Text style={styles.permSub}>
          Allow camera access to stream scanned barcodes straight into your Desktop POS.
        </Text>
        <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
          <Text style={styles.permBtnText}>Grant Camera Access</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.cameraSection}>
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          enableTorch={torch}
          barcodeScannerSettings={{
            barcodeTypes: ['qr', 'ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39'],
          }}
          onBarcodeScanned={handleCameraScan}
        />

        <View style={[styles.topBar, { paddingTop: insets.top + SPACING.sm }]}>
          <TouchableOpacity style={styles.roundBtn} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={22} color={COLORS.textOnPrimary} />
          </TouchableOpacity>
          <View style={styles.statusPill}>
            <View
              style={[
                styles.dot,
                { backgroundColor: status === 'connected' ? '#4ADE80' : '#FBBF24' },
              ]}
            />
            <Text style={styles.statusText}>
              {targetMode === 'add' ? 'Live -> Add Product' : 'Live -> POS Cart'}
            </Text>
          </View>
          <TouchableOpacity style={styles.roundBtn} onPress={() => setTorch((p) => !p)}>
            <Ionicons
              name={torch ? 'flash' : 'flash-off'}
              size={20}
              color={torch ? '#FACC15' : COLORS.textOnPrimary}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.viewfinderWrap}>
          <View style={styles.viewfinder} />
          {banner ? (
            <View
              style={[
                styles.toastBanner,
                { backgroundColor: banner.ok ? COLORS.primaryDark : COLORS.danger },
              ]}
            >
              <Ionicons
                name={banner.ok ? 'checkmark-circle' : 'alert-circle'}
                size={18}
                color={COLORS.textOnPrimary}
              />
              <Text style={styles.toastText} numberOfLines={1}>
                {banner.text}
              </Text>
            </View>
          ) : (
            <Text style={styles.hintText}>Point at product barcode (1.5s duplicate guard)</Text>
          )}
        </View>
      </View>

      <View style={styles.tray}>
        {/* Target mode segmented switch */}
        <View style={styles.modeToggleRow}>
          <TouchableOpacity
            style={[styles.modePill, targetMode === 'cart' && styles.modePillActive]}
            onPress={() => setTargetMode('cart')}
          >
            <Ionicons
              name="cart-outline"
              size={16}
              color={targetMode === 'cart' ? COLORS.textOnPrimary : COLORS.textSecondary}
            />
            <Text style={[styles.modePillText, targetMode === 'cart' && styles.modePillTextActive]}>
              POS Cart
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modePill, targetMode === 'add' && styles.modePillActive]}
            onPress={() => setTargetMode('add')}
          >
            <Ionicons
              name="add-circle-outline"
              size={16}
              color={targetMode === 'add' ? COLORS.textOnPrimary : COLORS.textSecondary}
            />
            <Text style={[styles.modePillText, targetMode === 'add' && styles.modePillTextActive]}>
              Add Product
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.modeHelper}>
          {targetMode === 'add'
            ? 'Open the Add Product form on Desktop POS, then scan a new barcode.'
            : 'Keep POS Register open on Desktop to add scanned items to checkout.'}
        </Text>

        <View style={styles.manualRow}>
          <TextInput
            style={styles.manualInput}
            placeholder="Or enter barcode manually..."
            placeholderTextColor={COLORS.textMuted}
            value={manualBarcode}
            onChangeText={setManualBarcode}
            onSubmitEditing={() => {
              void dispatchBarcode(manualBarcode, false);
              setManualBarcode('');
            }}
          />
          <TouchableOpacity
            style={styles.sendBtn}
            onPress={() => {
              void dispatchBarcode(manualBarcode, false);
              setManualBarcode('');
            }}
          >
            <Ionicons name="send" size={18} color={COLORS.textOnPrimary} />
          </TouchableOpacity>
        </View>

        <Text style={styles.trayTitle}>Sent to Desktop ({liveHistory.length})</Text>
        <FlatList
          data={liveHistory}
          keyExtractor={(item) => item.id}
          style={styles.historyList}
          renderItem={({ item }) => (
            <View style={styles.historyRow}>
              <Ionicons
                name={item.status === 'sent' ? 'checkmark-circle' : 'close-circle'}
                size={18}
                color={item.status === 'sent' ? COLORS.success : COLORS.danger}
              />
              <Text style={styles.historyCode} numberOfLines={1}>
                {item.barcode}
              </Text>
              <Text style={styles.historyTime}>
                {new Date(item.scannedAtMs).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                  second: '2-digit',
                })}
              </Text>
            </View>
          )}
          ListEmptyComponent={
            <Text style={styles.emptyHistory}>Scans appear on Desktop POS within 1.5s.</Text>
          }
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  centeredDark: {
    flex: 1,
    backgroundColor: '#0F172A',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
    gap: SPACING.md,
  },
  permTitle: { fontSize: 19, fontWeight: '700', color: COLORS.textOnPrimary },
  permSub: { fontSize: 13, color: COLORS.textMuted, textAlign: 'center' },
  permBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: RADIUS.full,
  },
  permBtnText: { color: COLORS.textOnPrimary, fontWeight: '700' },
  cameraSection: { flex: 1.15, justifyContent: 'space-between' },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
  },
  roundBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { color: COLORS.textOnPrimary, fontSize: 13, fontWeight: '700' },
  viewfinderWrap: { alignItems: 'center', paddingBottom: SPACING.md, gap: SPACING.sm },
  viewfinder: {
    width: 250,
    height: 140,
    borderWidth: 3,
    borderColor: COLORS.primaryMuted,
    borderRadius: RADIUS.lg,
  },
  toastBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    maxWidth: '90%',
  },
  toastText: { color: COLORS.textOnPrimary, fontSize: 13, fontWeight: '700' },
  hintText: {
    color: COLORS.textOnPrimary,
    fontSize: 12,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  tray: {
    flex: 1.05,
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: SPACING.md,
    paddingHorizontal: SPACING.lg,
    gap: SPACING.xs + 2,
  },
  modeToggleRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADIUS.md,
    padding: 3,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  modePill: {
    flex: 1,
    height: 36,
    borderRadius: RADIUS.sm + 2,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  modePillActive: { backgroundColor: COLORS.primary },
  modePillText: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary },
  modePillTextActive: { color: COLORS.textOnPrimary },
  modeHelper: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 2 },
  manualRow: { flexDirection: 'row', gap: 8 },
  manualInput: {
    flex: 1,
    height: 44,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trayTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary, marginTop: 4 },
  historyList: { flex: 1 },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
  },
  historyCode: { flex: 1, fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  historyTime: { fontSize: 12, color: COLORS.textMuted },
  emptyHistory: { fontSize: 13, color: COLORS.textMuted, textAlign: 'center', marginTop: 14 },
});
