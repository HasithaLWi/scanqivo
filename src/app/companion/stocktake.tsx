import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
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
import { SafeBottomSheet } from '@/components/SafeBottomSheet';
import { usePosCompanion } from '@/context/PosCompanionContext';
import { PosAuthRevokedError } from '@/services/posCompanionClient';
import { COLORS, RADIUS, SPACING } from '@/theme/colors';
import {
  PosStocktakeBatchResult,
  PosStocktakeDraftItem,
  StocktakeScanFeedback,
} from '@/types/companion';

function roundDisplay(value: number): number {
  return Math.max(0, Number(value.toFixed(3)));
}

export default function OfflineStocktakeScreen() {
  const {
    config,
    stocktakeDraft,
    addOrIncrementStocktakeItem,
    setStocktakeMode,
    setStocktakeItemQty,
    resetStocktakeItemToOne,
    removeStocktakeItem,
    clearStocktakeBatch,
    refreshStocktakePosStocks,
    submitStocktakeBatch,
  } = usePosCompanion();
  const [permission, requestPermission] = useCameraPermissions();

  const [cameraOpen, setCameraOpen] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [scanFeedback, setScanFeedback] = useState<StocktakeScanFeedback | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [checkingPosStock, setCheckingPosStock] = useState(false);
  const [posReachable, setPosReachable] = useState<boolean | null>(null);
  const [uploading, setUploading] = useState(false);
  const [lastResult, setLastResult] = useState<PosStocktakeBatchResult | null>(null);
  const lastScanRef = useRef<{ code: string; at: number }>({ code: '', at: 0 });

  const mode = stocktakeDraft.mode;

  const handleAddCode = useCallback(
    async (raw: string, fromCamera = false) => {
      const code = raw.trim();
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
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      const feedback = await addOrIncrementStocktakeItem(code);
      if (feedback) {
        setScanFeedback(feedback);
      }
      if (!fromCamera) setManualCode('');
    },
    [addOrIncrementStocktakeItem]
  );

  const handleCameraScanned = useCallback(
    (res: BarcodeScanningResult) => {
      if (res.data) {
        void handleAddCode(res.data, true);
      }
    },
    [handleAddCode]
  );

  const openConfirmSheet = async () => {
    if (!config) {
      Alert.alert('Not Paired', 'Pair with Desktop POS before uploading your offline batch.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Pair Now', onPress: () => router.push('/companion/pair') },
      ]);
      return;
    }
    if (stocktakeDraft.items.length === 0) {
      Alert.alert('Empty Batch', 'Scan at least one product before uploading.');
      return;
    }

    setConfirmOpen(true);
    setCheckingPosStock(true);
    setPosReachable(null);
    const { reachable } = await refreshStocktakePosStocks();
    setPosReachable(reachable);
    setCheckingPosStock(false);
  };

  const handleConfirmUpload = async () => {
    setUploading(true);
    try {
      const res = await submitStocktakeBatch();
      setConfirmOpen(false);
      setScanFeedback(null);
      setLastResult(res);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      if (res.unmatched_codes.length === 0) {
        Alert.alert('Stocktake Synced', `Reconciled ${res.reconciled_items} item(s) in Desktop POS.`);
      }
    } catch (err) {
      const msg = (err as Error).message;
      Alert.alert('Upload Stopped (Batch Kept Offline)', msg);
      if (err instanceof PosAuthRevokedError) {
        setConfirmOpen(false);
        router.replace('/companion/pair');
      }
    } finally {
      setUploading(false);
    }
  };

  const handleClear = () => {
    if (stocktakeDraft.items.length === 0) return;
    Alert.alert('Reset & Start Over', 'Clear all counted items in this offline batch?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset Batch',
        style: 'destructive',
        onPress: async () => {
          await clearStocktakeBatch();
          setScanFeedback(null);
          setConfirmOpen(false);
        },
      },
    ]);
  };

  const renderItem = ({ item }: { item: PosStocktakeDraftItem }) => {
    const posKnown = item.posKnownStock;
    const isDropWarning =
      mode === 'replace' && posKnown !== undefined && item.countedQty < posKnown;
    const uploadTotal =
      mode === 'add' && posKnown !== undefined
        ? roundDisplay(posKnown + item.countedQty)
        : item.countedQty;

    return (
      <View style={[styles.itemCard, isDropWarning && styles.itemCardWarning]}>
        <View style={styles.itemTopRow}>
          <View style={styles.flex}>
            <Text style={styles.itemTitle} numberOfLines={1}>
              {item.productName || item.barcode}
            </Text>
            <Text style={styles.itemSub} numberOfLines={1}>
              {item.productName ? `${item.barcode} • ` : ''}
              Updated{' '}
              {new Date(item.updatedAtMs).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.delBtn}
            onPress={() => void removeStocktakeItem(item.barcode)}
          >
            <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
          </TouchableOpacity>
        </View>

        <View style={styles.itemBottomRow}>
          <View style={styles.stockInfoCol}>
            {posKnown !== undefined ? (
              mode === 'add' ? (
                <Text style={styles.addPreviewText}>
                  POS: {posKnown} + {item.countedQty} {'->'} Total: {uploadTotal}
                </Text>
              ) : (
                <Text style={isDropWarning ? styles.warnPreviewText : styles.replacePreviewText}>
                  POS: {posKnown} {'->'} Set to {item.countedQty}
                  {isDropWarning ? ' (Lowers stock)' : ''}
                </Text>
              )
            ) : (
              <Text style={styles.offlinePreviewText}>
                {mode === 'add'
                  ? `+${item.countedQty} (POS stock checks on upload)`
                  : `Sets POS stock to ${item.countedQty}`}
              </Text>
            )}
          </View>

          <View style={styles.qtyControls}>
            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() => void setStocktakeItemQty(item.barcode, Math.max(0, item.countedQty - 1))}
            >
              <Ionicons name="remove" size={16} color={COLORS.textPrimary} />
            </TouchableOpacity>
            <TextInput
              style={styles.qtyInput}
              keyboardType="decimal-pad"
              value={String(item.countedQty)}
              onChangeText={(txt) => {
                const parsed = Number.parseFloat(txt);
                void setStocktakeItemQty(item.barcode, Number.isNaN(parsed) ? 0 : parsed);
              }}
            />
            <TouchableOpacity
              style={styles.stepBtn}
              onPress={() => void setStocktakeItemQty(item.barcode, roundDisplay(item.countedQty + 1))}
            >
              <Ionicons name="add" size={16} color={COLORS.textPrimary} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const totalCountedUnits = roundDisplay(
    stocktakeDraft.items.reduce((sum, item) => sum + item.countedQty, 0)
  );

  return (
    <View style={styles.container}>
      <View style={styles.topPanel}>
        {/* Mode Selector: Add vs Full Replace */}
        <View style={styles.modeToggleRow}>
          <TouchableOpacity
            style={[styles.modePill, mode === 'add' && styles.modePillAddActive]}
            onPress={() => void setStocktakeMode('add')}
          >
            <Ionicons
              name="add-circle-outline"
              size={16}
              color={mode === 'add' ? COLORS.textOnPrimary : COLORS.textSecondary}
            />
            <Text style={[styles.modePillText, mode === 'add' && styles.modePillTextActive]}>
              + Add to POS Stock
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modePill, mode === 'replace' && styles.modePillReplaceActive]}
            onPress={() => void setStocktakeMode('replace')}
          >
            <Ionicons
              name="swap-horizontal-outline"
              size={16}
              color={mode === 'replace' ? COLORS.textOnPrimary : COLORS.textSecondary}
            />
            <Text style={[styles.modePillText, mode === 'replace' && styles.modePillTextActive]}>
              Replace POS Stock
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={[styles.modeNote, mode === 'replace' && styles.modeNoteWarn]}>
          {mode === 'add'
            ? 'Safe mode: adds your counted quantities onto existing Desktop POS stock.'
            : 'Full shelf count: replaces Desktop POS stock numbers on upload.'}
        </Text>

        <View style={styles.batchHeader}>
          <Text style={styles.batchId}>{stocktakeDraft.batchId || 'New Batch'}</Text>
          <TouchableOpacity
            style={styles.camToggle}
            onPress={async () => {
              if (!cameraOpen && !permission?.granted) {
                const res = await requestPermission();
                if (!res.granted) return;
              }
              setCameraOpen((p) => !p);
            }}
          >
            <Ionicons
              name={cameraOpen ? 'close' : 'camera-outline'}
              size={18}
              color={COLORS.textOnPrimary}
            />
            <Text style={styles.camToggleText}>{cameraOpen ? 'Hide Cam' : 'Scan Items'}</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.addRow}>
          <TextInput
            style={styles.input}
            placeholder="Enter barcode manually..."
            placeholderTextColor={COLORS.textMuted}
            value={manualCode}
            onChangeText={setManualCode}
            onSubmitEditing={() => void handleAddCode(manualCode, false)}
          />
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => void handleAddCode(manualCode, false)}
          >
            <Ionicons name="add" size={22} color={COLORS.textOnPrimary} />
          </TouchableOpacity>
        </View>

        {scanFeedback ? (
          <View
            style={[
              styles.feedbackBanner,
              scanFeedback.existed ? styles.feedbackRepeat : styles.feedbackNew,
            ]}
          >
            <View style={styles.flex}>
              <Text style={styles.feedbackText} numberOfLines={2}>
                {scanFeedback.existed
                  ? `Already in list (${scanFeedback.barcode}): ${scanFeedback.previousQty} -> ${scanFeedback.newQty}`
                  : `Added ${scanFeedback.barcode} (Qty: ${scanFeedback.newQty})`}
              </Text>
            </View>
            {scanFeedback.existed ? (
              <TouchableOpacity
                style={styles.resetOneChip}
                onPress={async () => {
                  await resetStocktakeItemToOne(scanFeedback.barcode);
                  setScanFeedback({
                    ...scanFeedback,
                    previousQty: scanFeedback.newQty,
                    newQty: 1,
                  });
                }}
              >
                <Text style={styles.resetOneChipText}>Reset to 1</Text>
              </TouchableOpacity>
            ) : null}
            <TouchableOpacity onPress={() => setScanFeedback(null)}>
              <Ionicons name="close" size={18} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
        ) : null}

        {cameraOpen && permission?.granted ? (
          <View style={styles.cameraBox}>
            <CameraView
              style={StyleSheet.absoluteFill}
              facing="back"
              barcodeScannerSettings={{
                barcodeTypes: ['qr', 'ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39'],
              }}
              onBarcodeScanned={handleCameraScanned}
            />
            <View style={styles.frame} />
          </View>
        ) : null}

        {lastResult ? (
          <View
            style={[
              styles.resultBanner,
              {
                backgroundColor:
                  lastResult.unmatched_codes.length > 0 ? COLORS.warningBg : COLORS.successBg,
              },
            ]}
          >
            <Text style={styles.resultTitle}>
              Last Upload: {lastResult.reconciled_items} reconciled
            </Text>
            {lastResult.unmatched_codes.length > 0 ? (
              <Text style={styles.unmatchedText}>
                Unmatched barcodes ({lastResult.unmatched_codes.length}):{' '}
                {lastResult.unmatched_codes.join(', ')}
              </Text>
            ) : null}
          </View>
        ) : null}
      </View>

      <FlatList
        data={stocktakeDraft.items}
        keyExtractor={(item) => item.barcode}
        contentContainerStyle={styles.list}
        renderItem={renderItem}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="clipboard-outline" size={48} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>Offline Stocktake Ready</Text>
            <Text style={styles.emptySub}>
              Scan warehouse shelves even without Wi-Fi. Choose + Add or Replace before syncing with Desktop POS.
            </Text>
          </View>
        }
      />

      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.clearBtn} onPress={handleClear}>
          <Text style={styles.clearBtnText}>Reset</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.uploadBtn,
            mode === 'replace' && styles.uploadBtnReplace,
            uploading && styles.disabledBtn,
          ]}
          onPress={openConfirmSheet}
          disabled={uploading}
        >
          <Ionicons name="cloud-upload-outline" size={20} color={COLORS.textOnPrimary} />
          <Text style={styles.uploadBtnText}>
            Review & Upload ({stocktakeDraft.items.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Pre-Upload Confirmation Sheet */}
      <Modal
        visible={confirmOpen}
        transparent
        animationType="slide"
        onRequestClose={() => {
          if (!uploading) setConfirmOpen(false);
        }}
      >
        <View style={styles.modalBackdrop}>
          <TouchableOpacity
            style={styles.flex}
            activeOpacity={1}
            onPress={() => {
              if (!uploading) setConfirmOpen(false);
            }}
          />
          <SafeBottomSheet>
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Review Stocktake Upload</Text>
              <View
                style={[
                  styles.modeConfirmPill,
                  mode === 'add' ? styles.modeBadgeAdd : styles.modeBadgeReplace,
                ]}
              >
                <Text
                  style={[
                    styles.modeConfirmText,
                    { color: mode === 'add' ? COLORS.primaryDark : COLORS.warning },
                  ]}
                >
                  {mode === 'add' ? '+ Add to POS Stock' : 'Replace POS Stock'}
                </Text>
              </View>
            </View>

            <Text style={styles.sheetSummary}>
              {stocktakeDraft.items.length} item(s) • {totalCountedUnits} total counted units
            </Text>

            {mode === 'replace' ? (
              <View style={styles.warnBox}>
                <Ionicons name="warning" size={18} color={COLORS.warning} />
                <View style={styles.flex}>
                  <Text style={styles.warnBoxText}>
                    Replace mode will overwrite Desktop POS stock with your counted numbers.
                  </Text>
                </View>
                <TouchableOpacity onPress={() => void setStocktakeMode('add')}>
                  <Text style={styles.switchModeLink}>Use + Add</Text>
                </TouchableOpacity>
              </View>
            ) : null}

            {checkingPosStock ? (
              <View style={styles.checkingRow}>
                <ActivityIndicator size="small" color={COLORS.primary} />
                <Text style={styles.checkingText}>Checking current Desktop POS stock...</Text>
              </View>
            ) : posReachable === false && mode === 'add' ? (
              <View style={styles.warnBox}>
                <Ionicons name="cloud-offline-outline" size={18} color={COLORS.danger} />
                <Text style={[styles.warnBoxText, { color: COLORS.danger }]}>
                  Desktop POS is unreachable. + Add mode needs Wi-Fi to read current stock before adding.
                </Text>
              </View>
            ) : null}

            <ScrollView style={styles.previewList} showsVerticalScrollIndicator={false}>
              {stocktakeDraft.items.map((item) => {
                const posQty = item.posKnownStock;
                const afterQty =
                  mode === 'add' && posQty !== undefined
                    ? roundDisplay(posQty + item.countedQty)
                    : item.countedQty;
                const drops = mode === 'replace' && posQty !== undefined && afterQty < posQty;

                return (
                  <View key={item.barcode} style={styles.previewRow}>
                    <Text style={styles.previewName} numberOfLines={1}>
                      {item.productName || item.barcode}
                    </Text>
                    <Text style={[styles.previewDelta, drops && { color: COLORS.warning }]}>
                      {posQty !== undefined
                        ? `${posQty} -> ${afterQty}`
                        : mode === 'add'
                        ? `+${item.countedQty}`
                        : `= ${afterQty}`}
                    </Text>
                  </View>
                );
              })}
            </ScrollView>

            <View style={styles.sheetActions}>
              <TouchableOpacity
                style={[
                  styles.confirmUploadBtn,
                  mode === 'replace' && styles.uploadBtnReplace,
                  (uploading || checkingPosStock) && styles.disabledBtn,
                ]}
                disabled={uploading || checkingPosStock}
                onPress={handleConfirmUpload}
              >
                {uploading ? (
                  <ActivityIndicator color={COLORS.textOnPrimary} />
                ) : (
                  <Text style={styles.confirmUploadText}>
                    {mode === 'add' ? 'Confirm & Add to POS' : 'Confirm & Replace POS Stock'}
                  </Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.resetStartBtn}
                disabled={uploading}
                onPress={handleClear}
              >
                <Text style={styles.resetStartText}>Reset Batch & Start Over</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelSheetBtn}
                disabled={uploading}
                onPress={() => setConfirmOpen(false)}
              >
                <Text style={styles.cancelSheetText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </SafeBottomSheet>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  flex: { flex: 1 },
  topPanel: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    gap: SPACING.sm,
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
  modePillAddActive: { backgroundColor: COLORS.primary },
  modePillReplaceActive: { backgroundColor: COLORS.warning },
  modePillText: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  modePillTextActive: { color: COLORS.textOnPrimary },
  modeNote: { fontSize: 12, color: COLORS.textSecondary },
  modeNoteWarn: { color: COLORS.warning, fontWeight: '600' },
  batchHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  batchId: { fontSize: 12, fontWeight: '700', color: COLORS.textMuted },
  camToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
  },
  camToggleText: { color: COLORS.textOnPrimary, fontSize: 12, fontWeight: '700' },
  addRow: { flexDirection: 'row', gap: 8 },
  input: {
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
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  feedbackBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
  },
  feedbackRepeat: {
    backgroundColor: COLORS.warningBg,
    borderWidth: 1,
    borderColor: COLORS.warning,
  },
  feedbackNew: {
    backgroundColor: COLORS.successBg,
  },
  feedbackText: { fontSize: 12, fontWeight: '700', color: COLORS.textPrimary },
  resetOneChip: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.warning,
  },
  resetOneChipText: { fontSize: 11, fontWeight: '700', color: COLORS.warning },
  cameraBox: {
    height: 160,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000',
  },
  frame: {
    width: 210,
    height: 95,
    borderWidth: 3,
    borderColor: COLORS.primaryMuted,
    borderRadius: RADIUS.md,
  },
  resultBanner: { padding: SPACING.sm, borderRadius: RADIUS.md, gap: 4 },
  resultTitle: { fontSize: 13, fontWeight: '700', color: COLORS.textPrimary },
  unmatchedText: { fontSize: 12, color: COLORS.danger, fontWeight: '600' },
  list: { padding: SPACING.md, gap: SPACING.sm },
  itemCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  itemCardWarning: {
    borderColor: COLORS.warning,
    backgroundColor: '#FFFDF7',
  },
  itemTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  itemTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  itemSub: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  itemBottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  stockInfoCol: { flex: 1 },
  addPreviewText: { fontSize: 12, fontWeight: '700', color: COLORS.primaryDark },
  replacePreviewText: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  warnPreviewText: { fontSize: 12, fontWeight: '700', color: COLORS.warning },
  offlinePreviewText: { fontSize: 12, color: COLORS.textSecondary },
  qtyControls: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  stepBtn: {
    width: 30,
    height: 32,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyInput: {
    width: 50,
    height: 32,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.sm,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  delBtn: { padding: 4 },
  empty: { alignItems: 'center', paddingVertical: 44, paddingHorizontal: SPACING.xl },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary, marginTop: SPACING.md },
  emptySub: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', marginTop: 6 },
  bottomBar: {
    flexDirection: 'row',
    gap: SPACING.sm,
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  clearBtn: {
    paddingHorizontal: 18,
    height: 48,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearBtnText: { fontSize: 14, fontWeight: '600', color: COLORS.textSecondary },
  uploadBtn: {
    flex: 1,
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  uploadBtnReplace: { backgroundColor: COLORS.warning },
  disabledBtn: { opacity: 0.65 },
  uploadBtnText: { color: COLORS.textOnPrimary, fontSize: 15, fontWeight: '700' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 4,
  },
  sheetTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary },
  modeConfirmPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  modeBadgeAdd: { backgroundColor: COLORS.successBg },
  modeBadgeReplace: { backgroundColor: COLORS.warningBg },
  modeConfirmText: { fontSize: 11, fontWeight: '700' },
  sheetSummary: { fontSize: 13, color: COLORS.textSecondary, marginBottom: SPACING.sm },
  warnBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.warningBg,
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.sm,
  },
  warnBoxText: { fontSize: 12, color: COLORS.warning, fontWeight: '600' },
  switchModeLink: { fontSize: 12, fontWeight: '800', color: COLORS.primaryDark },
  checkingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
  },
  checkingText: { fontSize: 12, color: COLORS.textSecondary },
  previewList: {
    maxHeight: 180,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.divider,
    marginVertical: SPACING.sm,
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.divider,
    gap: 10,
  },
  previewName: { flex: 1, fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  previewDelta: { fontSize: 13, fontWeight: '700', color: COLORS.primaryDark },
  sheetActions: { gap: SPACING.sm, marginTop: SPACING.xs },
  confirmUploadBtn: {
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmUploadText: { fontSize: 15, fontWeight: '700', color: COLORS.textOnPrimary },
  resetStartBtn: {
    height: 44,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  resetStartText: { fontSize: 14, fontWeight: '700', color: COLORS.danger },
  cancelSheetBtn: {
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelSheetText: { fontSize: 14, fontWeight: '600', color: COLORS.textSecondary },
});
