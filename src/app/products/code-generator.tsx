import React, { useRef, useState } from 'react';
import { Alert, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import QRCode from 'react-native-qrcode-svg';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { useLocalSearchParams } from 'expo-router';
import { useInventory } from '@/context/InventoryContext';
import { COLORS, RADIUS, SPACING } from '@/theme/colors';

export default function CodeGeneratorScreen() {
  const { productId } = useLocalSearchParams<{ productId: string }>();
  const { getProductById } = useInventory();
  const product = productId ? getProductById(productId) : undefined;
  const [mode, setMode] = useState<'qr' | 'barcode'>('qr');
  const qrRef = useRef<{ toDataURL: (cb: (data: string) => void) => void } | null>(null);

  if (!product) {
    return (
      <View style={styles.container}>
        <Text style={styles.missing}>Product not found.</Text>
      </View>
    );
  }

  const qrValue =
    mode === 'qr' ? `scanqivo://product/${product.id}` : product.barcode;

  const handleShareImage = async () => {
    if (!qrRef.current) {
      await Share.share({ message: `${product.name} — Code: ${qrValue}` });
      return;
    }

    qrRef.current.toDataURL(async (base64Data: string) => {
      try {
        const fileUri = `${FileSystem.cacheDirectory}scanqivo_${product.id}.png`;
        await FileSystem.writeAsStringAsync(fileUri, base64Data, {
          encoding: FileSystem.EncodingType.Base64,
        });
        if (await Sharing.isAvailableAsync()) {
          await Sharing.shareAsync(fileUri, {
            mimeType: 'image/png',
            dialogTitle: `Share ${product.name} QR Code`,
          });
        } else {
          Alert.alert('Saved', `QR image saved to ${fileUri}`);
        }
      } catch (err) {
        Alert.alert('Share Error', (err as Error).message);
      }
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.toggleRow}>
        <TouchableOpacity
          style={[styles.toggleBtn, mode === 'qr' && styles.toggleActive]}
          onPress={() => setMode('qr')}
        >
          <Text style={[styles.toggleText, mode === 'qr' && styles.toggleTextActive]}>
            Scanqivo QR
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toggleBtn, mode === 'barcode' && styles.toggleActive]}
          onPress={() => setMode('barcode')}
        >
          <Text style={[styles.toggleText, mode === 'barcode' && styles.toggleTextActive]}>
            Raw Barcode QR
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.codeCard}>
        <Text style={styles.productName}>{product.name}</Text>
        <Text style={styles.category}>{product.category}</Text>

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
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: SPACING.lg },
  missing: { textAlign: 'center', marginTop: 40, color: COLORS.textSecondary },
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.full,
    padding: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.lg,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADIUS.full,
    alignItems: 'center',
  },
  toggleActive: { backgroundColor: COLORS.primary },
  toggleText: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  toggleTextActive: { color: COLORS.textOnPrimary },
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
