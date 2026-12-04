import React, { useCallback, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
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
import { parsePairingQrPayload } from '@/services/posCompanionClient';
import { COLORS, RADIUS, SPACING } from '@/theme/colors';

export default function PairDesktopPosScreen() {
  const { pairDevice } = usePosCompanion();
  const [permission, requestPermission] = useCameraPermissions();

  const [mode, setMode] = useState<'qr' | 'manual'>('qr');
  const [deviceName, setDeviceName] = useState('Scanqivo Mobile');
  const [manualUrl, setManualUrl] = useState('http://192.168.8.100:47830');
  const [manualCode, setManualCode] = useState('');
  const [pairing, setPairing] = useState(false);
  const lockRef = useRef(false);

  const handleQrScanned = useCallback(
    async (result: BarcodeScanningResult) => {
      if (lockRef.current || pairing) return;
      const payload = parsePairingQrPayload(result.data ?? '');
      if (!payload) return;

      if (payload.exp > 0 && Date.now() >= payload.exp) {
        lockRef.current = true;
        Alert.alert('Pairing Code Expired', 'Generate a new pairing code on your desktop POS.', [
          {
            text: 'OK',
            onPress: () => {
              lockRef.current = false;
            },
          },
        ]);
        return;
      }

      lockRef.current = true;
      setPairing(true);
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

      try {
        await pairDevice({
          urls: payload.urls,
          pairingCode: payload.code,
          deviceName: deviceName.trim() || 'Scanqivo Mobile',
          expectedBusinessId: payload.business_id,
        });
        router.back();
      } catch (err) {
        Alert.alert('Pairing Failed', (err as Error).message, [
          {
            text: 'Try Again',
            onPress: () => {
              lockRef.current = false;
            },
          },
        ]);
      } finally {
        setPairing(false);
      }
    },
    [pairing, pairDevice, deviceName]
  );

  const handleManualPair = async () => {
    if (!manualUrl.trim() || !manualCode.trim()) {
      Alert.alert('Missing Details', 'Enter both the POS LAN URL and the 6-digit pairing code.');
      return;
    }
    setPairing(true);
    try {
      await pairDevice({
        urls: [manualUrl.trim()],
        pairingCode: manualCode.trim(),
        deviceName: deviceName.trim() || 'Scanqivo Mobile',
      });
      router.back();
    } catch (err) {
      Alert.alert('Pairing Failed', (err as Error).message);
    } finally {
      setPairing(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Scanner Device Name</Text>
        <TextInput
          style={styles.input}
          value={deviceName}
          onChangeText={setDeviceName}
          placeholder="e.g. Samsung A05 Counter"
          placeholderTextColor={COLORS.textMuted}
        />

        <View style={styles.toggleRow}>
          <TouchableOpacity
            style={[styles.toggleBtn, mode === 'qr' && styles.toggleActive]}
            onPress={() => setMode('qr')}
          >
            <Ionicons
              name="qr-code-outline"
              size={16}
              color={mode === 'qr' ? COLORS.textOnPrimary : COLORS.textSecondary}
            />
            <Text style={[styles.toggleText, mode === 'qr' && styles.toggleTextActive]}>
              Scan Desktop QR
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleBtn, mode === 'manual' && styles.toggleActive]}
            onPress={() => setMode('manual')}
          >
            <Ionicons
              name="keypad-outline"
              size={16}
              color={mode === 'manual' ? COLORS.textOnPrimary : COLORS.textSecondary}
            />
            <Text style={[styles.toggleText, mode === 'manual' && styles.toggleTextActive]}>
              Manual Code
            </Text>
          </TouchableOpacity>
        </View>

        {mode === 'qr' ? (
          <View style={styles.qrCard}>
            {!permission ? (
              <ActivityIndicator color={COLORS.primary} />
            ) : !permission.granted ? (
              <View style={styles.permBox}>
                <Ionicons name="camera-outline" size={44} color={COLORS.primary} />
                <Text style={styles.permText}>
                  Camera permission is needed to scan the pairing QR from your POS Settings → Mobile Scanner.
                </Text>
                <TouchableOpacity style={styles.primaryBtn} onPress={requestPermission}>
                  <Text style={styles.primaryBtnText}>Allow Camera</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.cameraBox}>
                <CameraView
                  style={StyleSheet.absoluteFill}
                  facing="back"
                  barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                  onBarcodeScanned={pairing ? undefined : handleQrScanned}
                />
                <View style={styles.qrFrame} />
                {pairing ? (
                  <View style={styles.pairingOverlay}>
                    <ActivityIndicator size="large" color={COLORS.textOnPrimary} />
                    <Text style={styles.pairingText}>Connecting to Desktop POS...</Text>
                  </View>
                ) : null}
              </View>
            )}
            <Text style={styles.helperText}>
              Open Desktop POS → Settings → Mobile Scanner → Generate Pairing Code, then point at the QR code.
            </Text>
          </View>
        ) : (
          <View style={styles.manualCard}>
            <Text style={styles.label}>POS LAN URL</Text>
            <TextInput
              style={styles.input}
              value={manualUrl}
              onChangeText={setManualUrl}
              autoCapitalize="none"
              placeholder="http://192.168.1.25:47830"
              placeholderTextColor={COLORS.textMuted}
            />

            <Text style={styles.label}>6-Digit Pairing Code</Text>
            <TextInput
              style={styles.input}
              value={manualCode}
              onChangeText={setManualCode}
              keyboardType="number-pad"
              maxLength={6}
              placeholder="e.g. 482910"
              placeholderTextColor={COLORS.textMuted}
            />

            <TouchableOpacity
              style={[styles.primaryBtn, pairing && styles.disabledBtn]}
              onPress={handleManualPair}
              disabled={pairing}
            >
              {pairing ? (
                <ActivityIndicator color={COLORS.textOnPrimary} />
              ) : (
                <Text style={styles.primaryBtnText}>Pair Device</Text>
              )}
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, gap: SPACING.md },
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
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.full,
    padding: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  toggleBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: RADIUS.full,
  },
  toggleActive: { backgroundColor: COLORS.primary },
  toggleText: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  toggleTextActive: { color: COLORS.textOnPrimary },
  qrCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.md,
  },
  cameraBox: {
    height: 290,
    borderRadius: RADIUS.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000',
  },
  qrFrame: {
    width: 190,
    height: 190,
    borderWidth: 3,
    borderColor: COLORS.primaryMuted,
    borderRadius: RADIUS.lg,
  },
  pairingOverlay: {
    ...(StyleSheet.absoluteFill as object),
    backgroundColor: 'rgba(0,0,0,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  pairingText: { color: COLORS.textOnPrimary, fontSize: 14, fontWeight: '700' },
  permBox: { alignItems: 'center', padding: SPACING.lg, gap: SPACING.md },
  permText: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center' },
  helperText: { fontSize: 12, color: COLORS.textSecondary, textAlign: 'center' },
  manualCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.sm,
  },
  primaryBtn: {
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.sm,
  },
  disabledBtn: { opacity: 0.7 },
  primaryBtnText: { color: COLORS.textOnPrimary, fontSize: 15, fontWeight: '700' },
});
