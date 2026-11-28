import React, { useMemo, useRef, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-svg';
import { useLocalSearchParams } from 'expo-router';
import { useInventory } from '@/context/InventoryContext';
import { COLORS, RADIUS, SPACING } from '@/theme/colors';
import { QrCodeSvgRef, generateUniqueQrValue, shareQrCodeRef } from '@/utils/qrShare';

type QrMode = 'qr' | 'barcode' | 'custom';

export default function CodeGeneratorScreen() {
  const { productId } = useLocalSearchParams<{ productId?: string }>();
  const { products, getProductById } = useInventory();
  const product = productId ? getProductById(productId) : undefined;

  const existingCodes = useMemo(() => new Set(products.map((p) => p.barcode)), [products]);
  const [mode, setMode] = useState<QrMode>(product ? 'qr' : 'custom');
  const [customValue, setCustomValue] = useState(() => generateUniqueQrValue(existingCodes));
  const qrRef = useRef<QrCodeSvgRef | null>(null);

  const qrValue =
    mode === 'qr' && product
      ? `scanqivo://product/${product.id}`
      : mode === 'barcode' && product
      ? product.barcode || product.id
      : customValue.trim() || 'Scanqivo';

  const handleShareImage = () =>
    shareQrCodeRef(
      qrRef.current,
      product?.name ?? 'Scanqivo',
      qrValue,
      product ? `scanqivo_${product.id}` : `scanqivo_qr_${Date.now()}`
    );

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container}>
      {product ? (
        <View style={styles.toggleRow}>
          <TouchableOpacity
            style={[styles.toggleBtn, mode === 'qr' && styles.toggleActive]}
            onPress={() => setMode('qr')}
          >
            <Text style={[styles.toggleText, mode === 'qr' && styles.toggleTextActive]}>
              Product QR
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleBtn, mode === 'barcode' && styles.toggleActive]}
            onPress={() => setMode('barcode')}
          >
            <Text style={[styles.toggleText, mode === 'barcode' && styles.toggleTextActive]}>
              Barcode QR
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.toggleBtn, mode === 'custom' && styles.toggleActive]}
            onPress={() => setMode('custom')}
          >
            <Text style={[styles.toggleText, mode === 'custom' && styles.toggleTextActive]}>
              New Custom
            </Text>
          </TouchableOpacity>
        </View>
      ) : null}

      {mode === 'custom' ? (
        <View style={styles.customRow}>
          <TextInput
            style={styles.customInput}
            placeholder="Enter text or code for QR..."
            placeholderTextColor={COLORS.textMuted}
            value={customValue}
            onChangeText={setCustomValue}
          />
          <TouchableOpacity
            style={styles.regenBtn}
            onPress={() => setCustomValue(generateUniqueQrValue(existingCodes))}
          >
            <Ionicons name="refresh" size={20} color={COLORS.textOnPrimary} />
          </TouchableOpacity>
        </View>
      ) : null}

      <View style={styles.codeCard}>
        <Text style={styles.productName}>{product ? product.name : 'Custom QR Code'}</Text>
        <Text style={styles.category}>{product ? product.category : 'Scanqivo Generator'}</Text>

        <View style={styles.qrWrapper}>
          <QRCode
            value={qrValue}
            size={200}
            color={COLORS.textPrimary}
            backgroundColor="#FFFFFF"
            getRef={(ref) => {
              qrRef.current = ref;
            }}
          />
        </View>

        <Text style={styles.codeLabel}>Encoded Value</Text>
        <Text style={styles.codeValue}>{qrValue}</Text>
      </View>

      <TouchableOpacity style={styles.shareBtn} onPress={handleShareImage}>
        <Ionicons name="share-outline" size={20} color={COLORS.textOnPrimary} />
        <Text style={styles.shareBtnText}>Share / Export QR Image</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: COLORS.background },
  container: { padding: SPACING.lg, paddingBottom: 32 },
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.full,
    padding: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADIUS.full,
    alignItems: 'center',
  },
  toggleActive: { backgroundColor: COLORS.primary },
  toggleText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  toggleTextActive: { color: COLORS.textOnPrimary },
  customRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: SPACING.md,
    alignItems: 'center',
  },
  customInput: {
    flex: 1,
    height: 46,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  regenBtn: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  codeCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 3,
  },
  productName: { fontSize: 20, fontWeight: '800', color: COLORS.textPrimary },
  category: { fontSize: 13, color: COLORS.textMuted, marginTop: 2, marginBottom: SPACING.lg },
  qrWrapper: {
    padding: SPACING.md,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  codeLabel: { fontSize: 12, color: COLORS.textMuted, marginTop: SPACING.lg },
  codeValue: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginTop: 4,
    textAlign: 'center',
  },
  shareBtn: {
    marginTop: SPACING.xl,
    backgroundColor: COLORS.primary,
    height: 52,
    borderRadius: RADIUS.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  shareBtnText: { color: COLORS.textOnPrimary, fontSize: 16, fontWeight: '700' },
});
