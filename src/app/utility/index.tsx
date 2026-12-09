import React, { useCallback, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Modal,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  BarcodeScanningResult,
  BarcodeType,
  CameraView,
  scanFromURLAsync,
  useCameraPermissions,
} from 'expo-camera';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-svg';
import { SafeBottomSheet } from '@/components/SafeBottomSheet';
import { COLORS, RADIUS, SPACING } from '@/theme/colors';
import {
  QrCodeSvgRef,
  generateUniqueQrValue,
  saveQrCodeToGallery,
  shareQrCodeRef,
} from '@/utils/qrShare';

type UtilityTab = 'scan' | 'generate';
type GeneratePreset = 'url' | 'text' | 'wifi' | 'unique';

interface DecodedDetails {
  categoryLabel: string;
  openableUrl: string | null;
  wifiInfo: { ssid: string; security: string; password: string } | null;
}

function parseWifiQr(raw: string): { ssid: string; security: string; password: string } | null {
  if (!/^WIFI:/i.test(raw)) return null;
  const ssidMatch = raw.match(/S:([^;]*)/);
  const typeMatch = raw.match(/T:([^;]*)/);
  const passMatch = raw.match(/P:([^;]*)/);
  const ssid = ssidMatch?.[1]?.trim() || '';
  if (!ssid) return null;
  return {
    ssid,
    security: typeMatch?.[1]?.trim() || 'Open',
    password: passMatch?.[1] ?? '',
  };
}

function describeDecodedValue(raw: string): DecodedDetails {
  const value = raw.trim();
  const wifiInfo = parseWifiQr(value);
  if (wifiInfo) {
    return {
      categoryLabel: 'Wi-Fi Network',
      openableUrl: null,
      wifiInfo,
    };
  }
  if (/^https?:\/\/\S+$/i.test(value)) {
    return {
      categoryLabel: 'Website URL',
      openableUrl: value,
      wifiInfo: null,
    };
  }
  if (/^[a-z][a-z0-9+.-]*:\/\/\S+$/i.test(value) || /^(tel|mailto|sms|geo):\S+$/i.test(value)) {
    return {
      categoryLabel: 'App / Deep Link',
      openableUrl: value,
      wifiInfo: null,
    };
  }
  if (/^\d+$/.test(value)) {
    return {
      categoryLabel: `Numeric Code (${value.length} digits)`,
      openableUrl: null,
      wifiInfo: null,
    };
  }
  return {
    categoryLabel: `Text (${value.length} chars)`,
    openableUrl: null,
    wifiInfo: null,
  };
}

const STUDIO_BARCODE_TYPES: BarcodeType[] = [
  'qr',
  'ean13',
  'ean8',
  'upc_a',
  'upc_e',
  'code128',
  'code39',
];

export default function QrBarcodeStudioScreen() {
  const [permission, requestPermission] = useCameraPermissions();

  const [activeTab, setActiveTab] = useState<UtilityTab>('scan');
  const [torch, setTorch] = useState(false);
  const [scanningImage, setScanningImage] = useState(false);
  const [scannedResult, setScannedResult] = useState<{ data: string; type: string } | null>(null);
  const [copiedFlag, setCopiedFlag] = useState(false);

  // Generator states
  const [preset, setPreset] = useState<GeneratePreset>('url');
  const [urlInput, setUrlInput] = useState('https://');
  const [textInput, setTextInput] = useState('');
  const [wifiSsid, setWifiSsid] = useState('');
  const [wifiPassword, setWifiPassword] = useState('');
  const [uniqueCode, setUniqueCode] = useState(() => generateUniqueQrValue());
  const [savingGallery, setSavingGallery] = useState(false);
  const qrRef = useRef<QrCodeSvgRef | null>(null);

  const decodedDetails = useMemo(
    () => (scannedResult ? describeDecodedValue(scannedResult.data) : null),
    [scannedResult]
  );

  const applyScannedResult = useCallback(async (res: BarcodeScanningResult) => {
    const trimmed = res.data?.trim();
    if (!trimmed) return false;
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopiedFlag(false);
    setScannedResult({
      data: trimmed,
      type: String(res.type || 'code').toUpperCase(),
    });
    return true;
  }, []);

  const handleBarCodeScanned = useCallback(
    async (res: BarcodeScanningResult) => {
      if (scannedResult || scanningImage) return;
      await applyScannedResult(res);
    },
    [scannedResult, scanningImage, applyScannedResult]
  );

  const handlePickQrImage = useCallback(async () => {
    if (scanningImage) return;
    try {
      const picked = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 1,
      });
      if (picked.canceled || !picked.assets?.[0]?.uri) return;

      setScanningImage(true);
      const supportedTypes: BarcodeType[] =
        Platform.OS === 'ios' ? ['qr'] : STUDIO_BARCODE_TYPES;
      const results = await scanFromURLAsync(picked.assets[0].uri, supportedTypes);
      const validResult = results.find((item) => Boolean(item.data?.trim()));

      if (!validResult || !(await applyScannedResult(validResult))) {
        Alert.alert(
          'No Code Found',
          Platform.OS === 'ios'
            ? 'No readable QR code was found in that image. Try a clearer photo or crop closer to the QR code.'
            : 'No readable QR code or barcode was found in that image. Try a clearer, well-lit image.'
        );
      }
    } catch {
      Alert.alert(
        'Unable to Scan Image',
        'Could not read a code from that image. Please choose another photo or scan using the camera.'
      );
    } finally {
      setScanningImage(false);
    }
  }, [scanningImage, applyScannedResult]);

  const handleCopy = async (value: string) => {
    await Clipboard.setStringAsync(value);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopiedFlag(true);
    setTimeout(() => setCopiedFlag(false), 1800);
  };

  const handleOpenUrl = async (url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (!supported) {
        Alert.alert('Cannot Open Link', 'No app on this device supports opening this link.');
        return;
      }
      await Linking.openURL(url);
    } catch {
      Alert.alert('Cannot Open Link', 'Unable to open this link on this device.');
    }
  };

  const handleShareText = async (value: string) => {
    try {
      await Share.share({ message: value });
    } catch {
      // Ignore share cancellation/errors cleanly
    }
  };

  const qrValue = useMemo(() => {
    if (preset === 'url') {
      const trimmed = urlInput.trim();
      if (!trimmed) return 'https://scanqivo.app';
      return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    }
    if (preset === 'wifi') {
      const ssid = wifiSsid.trim() || 'ShopWiFi';
      const pass = wifiPassword;
      return `WIFI:T:WPA;S:${ssid};P:${pass};;`;
    }
    if (preset === 'unique') {
      return uniqueCode;
    }
    return textInput.trim() || 'Scanqivo';
  }, [preset, urlInput, textInput, wifiSsid, wifiPassword, uniqueCode]);

  return (
    <View style={styles.container}>
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'scan' && styles.tabBtnActive]}
          onPress={() => setActiveTab('scan')}
        >
          <Ionicons
            name="scan-outline"
            size={18}
            color={activeTab === 'scan' ? COLORS.textOnPrimary : COLORS.textSecondary}
          />
          <Text style={[styles.tabText, activeTab === 'scan' && styles.tabTextActive]}>
            Scan & Decode
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabBtn, activeTab === 'generate' && styles.tabBtnActive]}
          onPress={() => setActiveTab('generate')}
        >
          <Ionicons
            name="qr-code-outline"
            size={18}
            color={activeTab === 'generate' ? COLORS.textOnPrimary : COLORS.textSecondary}
          />
          <Text style={[styles.tabText, activeTab === 'generate' && styles.tabTextActive]}>
            Generate QR
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'scan' ? (
        <View style={styles.scanPane}>
          {!permission?.granted ? (
            <View style={styles.permCard}>
              <Ionicons name="camera-outline" size={52} color={COLORS.primary} />
              <Text style={styles.permTitle}>Camera Permission Needed</Text>
              <Text style={styles.permSub}>
                Allow camera access to scan and decode any QR code, URL, or barcode.
              </Text>
              <TouchableOpacity style={styles.primaryBtn} onPress={requestPermission}>
                <Text style={styles.primaryBtnText}>Allow Camera</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.uploadPermBtn}
                onPress={() => void handlePickQrImage()}
                disabled={scanningImage}
              >
                {scanningImage ? (
                  <ActivityIndicator size="small" color={COLORS.primaryDark} />
                ) : (
                  <Ionicons name="images-outline" size={18} color={COLORS.primaryDark} />
                )}
                <Text style={styles.uploadPermBtnText}>
                  {scanningImage ? 'Scanning Image...' : 'Upload QR Image'}
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.cameraContainer}>
              <CameraView
                style={StyleSheet.absoluteFill}
                facing="back"
                enableTorch={torch}
                barcodeScannerSettings={{
                  barcodeTypes: STUDIO_BARCODE_TYPES,
                }}
                onBarcodeScanned={
                  scannedResult || scanningImage ? undefined : handleBarCodeScanned
                }
              />
              <TouchableOpacity
                style={styles.torchBtn}
                onPress={() => setTorch((p) => !p)}
              >
                <Ionicons
                  name={torch ? 'flash' : 'flash-off'}
                  size={20}
                  color={torch ? '#FACC15' : COLORS.textOnPrimary}
                />
              </TouchableOpacity>
              <View style={styles.viewfinder} />
              <Text style={styles.camHint}>Point at any QR code or barcode to decode</Text>
              <TouchableOpacity
                style={styles.uploadCamBtn}
                onPress={() => void handlePickQrImage()}
                disabled={scanningImage}
                activeOpacity={0.85}
              >
                {scanningImage ? (
                  <ActivityIndicator size="small" color={COLORS.textOnPrimary} />
                ) : (
                  <Ionicons name="images-outline" size={18} color={COLORS.textOnPrimary} />
                )}
                <Text style={styles.uploadCamBtnText}>
                  {scanningImage ? 'Scanning Image...' : 'Upload QR from Gallery'}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.genContent} keyboardShouldPersistTaps="handled">
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.presetRow}
          >
            {(
              [
                { key: 'url', label: 'Website URL' },
                { key: 'text', label: 'Custom Text' },
                { key: 'wifi', label: 'Wi-Fi' },
                { key: 'unique', label: 'Unique Code' },
              ] as { key: GeneratePreset; label: string }[]
            ).map((item) => {
              const active = preset === item.key;
              return (
                <TouchableOpacity
                  key={item.key}
                  style={[styles.presetChip, active && styles.presetChipActive]}
                  onPress={() => setPreset(item.key)}
                >
                  <Text style={[styles.presetText, active && styles.presetTextActive]}>
                    {item.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {preset === 'url' ? (
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Website or Link URL</Text>
              <TextInput
                style={styles.input}
                placeholder="https://example.com"
                placeholderTextColor={COLORS.textMuted}
                autoCapitalize="none"
                keyboardType="url"
                value={urlInput}
                onChangeText={setUrlInput}
              />
            </View>
          ) : preset === 'text' ? (
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Custom Text / Details</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Enter custom details, contact info, or note..."
                placeholderTextColor={COLORS.textMuted}
                multiline
                value={textInput}
                onChangeText={setTextInput}
              />
            </View>
          ) : preset === 'wifi' ? (
            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Wi-Fi Network Name (SSID)</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. ShopWiFi"
                placeholderTextColor={COLORS.textMuted}
                value={wifiSsid}
                onChangeText={setWifiSsid}
              />
              <Text style={[styles.label, { marginTop: SPACING.sm }]}>Wi-Fi Password</Text>
              <TextInput
                style={styles.input}
                placeholder="Network password"
                placeholderTextColor={COLORS.textMuted}
                value={wifiPassword}
                onChangeText={setWifiPassword}
              />
            </View>
          ) : (
            <View style={styles.uniqueRow}>
              <TextInput
                style={[styles.input, styles.flex]}
                value={uniqueCode}
                onChangeText={setUniqueCode}
              />
              <TouchableOpacity
                style={styles.regenBtn}
                onPress={() => setUniqueCode(generateUniqueQrValue())}
              >
                <Ionicons name="refresh" size={20} color={COLORS.textOnPrimary} />
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.qrCard}>
            <View style={styles.qrBox}>
              <QRCode
                value={qrValue}
                size={190}
                quietZone={16}
                color={COLORS.textPrimary}
                backgroundColor="#FFFFFF"
                getRef={(ref) => {
                  qrRef.current = ref;
                }}
              />
            </View>
            <Text style={styles.encodedValue} selectable>
              {qrValue}
            </Text>
          </View>

          <View style={styles.genActions}>
            <TouchableOpacity style={styles.secondaryBtn} onPress={() => void handleCopy(qrValue)}>
              <Ionicons name="copy-outline" size={18} color={COLORS.primaryDark} />
              <Text style={styles.secondaryBtnText}>
                {copiedFlag ? 'Copied!' : 'Copy Value'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.secondaryBtn}
              onPress={() =>
                shareQrCodeRef(
                  qrRef.current,
                  'Scanqivo QR',
                  qrValue,
                  `scanqivo_studio_${Date.now()}`
                )
              }
            >
              <Ionicons name="share-outline" size={18} color={COLORS.primaryDark} />
              <Text style={styles.secondaryBtnText}>Share PNG</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.saveGalleryFullBtn}
            disabled={savingGallery}
            onPress={async () => {
              setSavingGallery(true);
              try {
                await saveQrCodeToGallery(qrRef.current, 'scanqivo_studio');
              } finally {
                setSavingGallery(false);
              }
            }}
          >
            {savingGallery ? (
              <ActivityIndicator size="small" color={COLORS.textOnPrimary} />
            ) : (
              <>
                <Ionicons name="download-outline" size={19} color={COLORS.textOnPrimary} />
                <Text style={styles.primaryBtnText}>Save to Gallery</Text>
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      )}

      <Modal
        visible={Boolean(scannedResult)}
        transparent
        animationType="slide"
        onRequestClose={() => setScannedResult(null)}
      >
        <View style={styles.modalBackdrop}>
          <SafeBottomSheet>
            <View style={styles.resHeader}>
              <View style={styles.resBadges}>
                <View style={styles.typePill}>
                  <Text style={styles.typePillText}>{scannedResult?.type}</Text>
                </View>
                {decodedDetails ? (
                  <View style={styles.metaPill}>
                    <Text style={styles.metaPillText}>{decodedDetails.categoryLabel}</Text>
                  </View>
                ) : null}
              </View>
              <TouchableOpacity onPress={() => setScannedResult(null)}>
                <Ionicons name="close" size={22} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.resLabel}>Decoded Value</Text>
            <View style={styles.resBox}>
              <Text style={styles.resValue} selectable>
                {scannedResult?.data}
              </Text>
            </View>

            {decodedDetails?.wifiInfo ? (
              <View style={styles.wifiBox}>
                <Text style={styles.wifiLine}>
                  Network: <Text style={styles.wifiBold}>{decodedDetails.wifiInfo.ssid}</Text>
                </Text>
                <Text style={styles.wifiLine}>
                  Security: <Text style={styles.wifiBold}>{decodedDetails.wifiInfo.security}</Text>
                </Text>
                {decodedDetails.wifiInfo.password ? (
                  <Text style={styles.wifiLine}>
                    Password: <Text style={styles.wifiBold}>{decodedDetails.wifiInfo.password}</Text>
                  </Text>
                ) : null}
              </View>
            ) : null}

            <View style={styles.resActions}>
              <TouchableOpacity
                style={styles.resActionBtn}
                onPress={() => scannedResult && void handleCopy(scannedResult.data)}
              >
                <Ionicons name="copy-outline" size={18} color={COLORS.primaryDark} />
                <Text style={styles.resActionText}>
                  {copiedFlag ? 'Copied!' : 'Copy Value'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.resShareBtn}
                onPress={() => scannedResult && void handleShareText(scannedResult.data)}
              >
                <Ionicons name="share-social-outline" size={18} color={COLORS.textPrimary} />
                <Text style={styles.resShareText}>Share</Text>
              </TouchableOpacity>
            </View>

            {decodedDetails?.openableUrl ? (
              <TouchableOpacity
                style={styles.openLinkBtn}
                onPress={() => void handleOpenUrl(decodedDetails.openableUrl!)}
              >
                <Ionicons name="open-outline" size={19} color={COLORS.textOnPrimary} />
                <Text style={styles.primaryBtnText}>Open Link</Text>
              </TouchableOpacity>
            ) : null}

            <TouchableOpacity style={styles.scanAgainBtn} onPress={() => setScannedResult(null)}>
              <Text style={styles.scanAgainText}>Scan Another Code</Text>
            </TouchableOpacity>
          </SafeBottomSheet>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  flex: { flex: 1 },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    padding: SPACING.sm,
    gap: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  tabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 42,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surfaceAlt,
  },
  tabBtnActive: { backgroundColor: COLORS.primary },
  tabText: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary },
  tabTextActive: { color: COLORS.textOnPrimary },
  scanPane: { flex: 1 },
  permCard: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
    gap: SPACING.md,
  },
  permTitle: { fontSize: 18, fontWeight: '700', color: COLORS.textPrimary },
  permSub: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center' },
  cameraContainer: {
    flex: 1,
    backgroundColor: '#000',
    alignItems: 'center',
    justifyContent: 'center',
  },
  torchBtn: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  viewfinder: {
    width: 240,
    height: 240,
    borderWidth: 3,
    borderColor: COLORS.primaryMuted,
    borderRadius: RADIUS.xl,
  },
  camHint: {
    marginTop: SPACING.lg,
    color: COLORS.textOnPrimary,
    fontSize: 13,
    fontWeight: '600',
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  uploadCamBtn: {
    marginTop: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
  },
  uploadCamBtnText: {
    color: COLORS.textOnPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  uploadPermBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: RADIUS.full,
  },
  uploadPermBtnText: {
    color: COLORS.primaryDark,
    fontSize: 14,
    fontWeight: '700',
  },
  genContent: { padding: SPACING.lg, gap: SPACING.md },
  presetRow: { gap: 8 },
  presetChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  presetChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  presetText: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  presetTextActive: { color: COLORS.textOnPrimary },
  fieldGroup: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  input: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    height: 46,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  textArea: { height: 88, paddingTop: 12, textAlignVertical: 'top' },
  uniqueRow: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  regenBtn: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.md,
  },
  qrBox: {
    padding: 4,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  encodedValue: { fontSize: 12, color: COLORS.textSecondary, textAlign: 'center' },
  genActions: { flexDirection: 'row', gap: SPACING.md },
  saveGalleryFullBtn: {
    height: 48,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  secondaryBtn: {
    flex: 1,
    height: 48,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primaryLight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  secondaryBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.primaryDark },
  shareBtn: {
    flex: 1,
    height: 48,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: RADIUS.full,
  },
  primaryBtnText: { color: COLORS.textOnPrimary, fontSize: 15, fontWeight: '700' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  resHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  resBadges: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  typePill: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  typePillText: { fontSize: 11, fontWeight: '800', color: COLORS.primaryDark },
  metaPill: {
    backgroundColor: COLORS.surfaceAlt,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  metaPillText: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary },
  resLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textMuted, marginBottom: 4 },
  resBox: {
    backgroundColor: COLORS.surfaceAlt,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.sm,
  },
  resValue: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  wifiBox: {
    backgroundColor: COLORS.infoBg,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    gap: 3,
    marginBottom: SPACING.md,
  },
  wifiLine: { fontSize: 12, color: COLORS.textSecondary },
  wifiBold: { fontWeight: '700', color: COLORS.textPrimary },
  resActions: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.md },
  resActionBtn: {
    flex: 1,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primaryLight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  resActionText: { fontSize: 14, fontWeight: '700', color: COLORS.primaryDark },
  resShareBtn: {
    flex: 1,
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  resShareText: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  openLinkBtn: {
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: SPACING.sm,
  },
  scanAgainBtn: {
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanAgainText: { fontSize: 14, fontWeight: '600', color: COLORS.textSecondary },
});
