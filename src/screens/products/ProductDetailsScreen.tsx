import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useInventory } from '../../context/InventoryContext';
import { COLORS, RADIUS, SPACING } from '../../theme/colors';
import { MovementType, RootStackParamList } from '../../types/models';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

type Props = NativeStackScreenProps<RootStackParamList, 'ProductDetails'>;

export const ProductDetailsScreen: React.FC<Props> = ({ navigation, route }) => {
  const { productId } = route.params;
  const { getProductById, scanHistory, removeProduct, adjustStock } = useInventory();
  const product = getProductById(productId);

  const [stockModalVisible, setStockModalVisible] = useState(false);
  const [movementType, setMovementType] = useState<MovementType>('stock_in');
  const [adjustAmount, setAdjustAmount] = useState('1');
  const [adjustNote, setAdjustNote] = useState('');
  const [busy, setBusy] = useState(false);

  const productScans = useMemo(
    () => scanHistory.filter((s) => s.productId === productId).slice(0, 5),
    [scanHistory, productId]
  );

  if (!product) {
    return (
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
            <Ionicons name="arrow-back" size={22} color={COLORS.textOnPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Product Details</Text>
          <View style={styles.iconBtn} />
        </View>
        <View style={styles.centered}>
          <Text style={styles.missingText}>Product not found or was deleted.</Text>
        </View>
      </SafeAreaView>
    );
  }

  const isLowStock = product.quantity <= product.lowStockThreshold;
  const isOutOfStock = product.quantity === 0;

  const handleShare = async () => {
    await Share.share({
      message: `${product.name}\nBarcode: ${product.barcode}\nPrice: ${formatCurrency(product.price)}\nIn Stock: ${product.quantity}`,
    });
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Product',
      `Are you sure you want to delete "${product.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              setBusy(true);
              await removeProduct(product);
              navigation.goBack();
            } catch (err) {
              Alert.alert('Delete Failed', (err as Error).message);
              setBusy(false);
            }
          },
        },
      ]
    );
  };

  const handleAdjustStock = async () => {
    const qty = Number(adjustAmount);
    if (Number.isNaN(qty) || qty < 0) {
      Alert.alert('Invalid Amount', 'Please enter a valid non-negative integer.');
      return;
    }
    setBusy(true);
    try {
      await adjustStock(product.id, movementType, qty, adjustNote);
      setStockModalVisible(false);
      setAdjustAmount('1');
      setAdjustNote('');
    } catch (err) {
      Alert.alert('Stock Update Failed', (err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textOnPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Product Details</Text>
        <TouchableOpacity onPress={handleShare} style={styles.iconBtn}>
          <Ionicons name="share-social-outline" size={22} color={COLORS.textOnPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.imageCard}>
          {product.imageUrl ? (
            <Image source={{ uri: product.imageUrl }} style={styles.image} resizeMode="contain" />
          ) : (
            <Ionicons name="cube-outline" size={72} color={COLORS.textMuted} />
          )}
        </View>

        <View style={styles.titleRow}>
          <View style={styles.flex}>
            <Text style={styles.productName}>{product.name}</Text>
            <Text style={styles.productPrice}>{formatCurrency(product.price)}</Text>
          </View>
          <View
            style={[
              styles.stockBadge,
              {
                backgroundColor: isOutOfStock
                  ? COLORS.dangerBg
                  : isLowStock
                  ? COLORS.warningBg
                  : COLORS.successBg,
              },
            ]}
          >
            <Ionicons
              name={isOutOfStock ? 'close-circle' : isLowStock ? 'alert-circle' : 'checkmark-circle'}
              size={15}
              color={isOutOfStock ? COLORS.danger : isLowStock ? COLORS.warning : COLORS.primaryDark}
            />
            <Text
              style={[
                styles.stockBadgeText,
                {
                  color: isOutOfStock
                    ? COLORS.danger
                    : isLowStock
                    ? COLORS.warning
                    : COLORS.primaryDark,
                },
              ]}
            >
              {isOutOfStock ? 'Out of Stock' : isLowStock ? `Low (${product.quantity})` : `In Stock (${product.quantity})`}
            </Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <Ionicons name="barcode-outline" size={20} color={COLORS.textSecondary} />
            <View>
              <Text style={styles.infoLabel}>Barcode</Text>
              <Text style={styles.infoValue}>{product.barcode}</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Ionicons name="pricetag-outline" size={20} color={COLORS.textSecondary} />
            <View>
              <Text style={styles.infoLabel}>Category</Text>
              <Text style={styles.infoValue}>{product.category}</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoRow}>
            <Ionicons name="document-text-outline" size={20} color={COLORS.textSecondary} />
            <View style={styles.flex}>
              <Text style={styles.infoLabel}>Description</Text>
              <Text style={styles.infoValue}>
                {product.description || 'No description provided.'}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.actionGrid}>
          <TouchableOpacity
            style={styles.actionTile}
            onPress={() => navigation.navigate('CodeGenerator', { productId: product.id })}
          >
            <Ionicons name="qr-code-outline" size={22} color={COLORS.primary} />
            <Text style={styles.actionTileText}>QR / Code</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionTile}
            onPress={() => navigation.navigate('ProductForm', { productId: product.id })}
          >
            <Ionicons name="create-outline" size={22} color={COLORS.info} />
            <Text style={styles.actionTileText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionTile}
            onPress={() => navigation.navigate('StockMovements', { productId: product.id })}
          >
            <Ionicons name="swap-vertical-outline" size={22} color={COLORS.warning} />
            <Text style={styles.actionTileText}>Movements</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionTile} onPress={handleDelete}>
            <Ionicons name="trash-outline" size={22} color={COLORS.danger} />
            <Text style={[styles.actionTileText, { color: COLORS.danger }]}>Delete</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.historyCard}>
          <Text style={styles.sectionTitle}>Recent Scan History</Text>
          {productScans.length === 0 ? (
            <Text style={styles.emptyHistory}>No scans recorded for this product yet.</Text>
          ) : (
            productScans.map((scan) => (
              <View key={scan.id} style={styles.scanRow}>
                <Ionicons name="calendar-outline" size={18} color={COLORS.primary} />
                <View style={styles.flex}>
                  <Text style={styles.scanDate}>{formatDateTime(scan.scannedAt)}</Text>
                  <Text style={styles.scanStatus}>
                    {scan.scanType.toUpperCase()} • Found
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={() => setStockModalVisible(true)}
        >
          <Ionicons name="add-circle-outline" size={20} color={COLORS.textOnPrimary} />
          <Text style={styles.primaryBtnText}>Adjust Stock Quantity</Text>
        </TouchableOpacity>
      </View>

      <Modal visible={stockModalVisible} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Adjust Stock</Text>
            <Text style={styles.modalSubtitle}>Current quantity: {product.quantity}</Text>

            <View style={styles.typeRow}>
              {(['stock_in', 'stock_out', 'adjustment'] as MovementType[]).map((t) => (
                <TouchableOpacity
                  key={t}
                  style={[styles.typeChip, movementType === t && styles.typeChipActive]}
                  onPress={() => setMovementType(t)}
                >
                  <Text style={[styles.typeText, movementType === t && styles.typeTextActive]}>
                    {t === 'stock_in' ? 'Stock In' : t === 'stock_out' ? 'Stock Out' : 'Set Exact'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              style={styles.modalInput}
              placeholder="Quantity"
              keyboardType="number-pad"
              value={adjustAmount}
              onChangeText={setAdjustAmount}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Note (optional, e.g. Restock)"
              value={adjustNote}
              onChangeText={setAdjustNote}
            />

            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setStockModalVisible(false)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.confirmBtn} onPress={handleAdjustStock} disabled={busy}>
                {busy ? (
                  <ActivityIndicator color={COLORS.textOnPrimary} />
                ) : (
                  <Text style={styles.confirmBtnText}>Confirm</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  flex: { flex: 1 },
  header: {
    backgroundColor: COLORS.primaryDark,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconBtn: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { fontSize: 18, fontWeight: '700', color: COLORS.textOnPrimary },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  missingText: { fontSize: 16, color: COLORS.textSecondary },
  content: { padding: SPACING.lg, paddingBottom: 100 },
  imageCard: {
    height: 200,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
    overflow: 'hidden',
  },
  image: { width: '100%', height: '100%' },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: SPACING.md,
  },
  productName: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary },
  productPrice: { fontSize: 20, fontWeight: '700', color: COLORS.primary, marginTop: 4 },
  stockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  stockBadgeText: { fontSize: 12, fontWeight: '700' },
  infoCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 8 },
  infoLabel: { fontSize: 12, color: COLORS.textMuted },
  infoValue: { fontSize: 15, fontWeight: '600', color: COLORS.textPrimary, marginTop: 2 },
  divider: { height: 1, backgroundColor: COLORS.divider },
  actionGrid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: SPACING.md,
  },
  actionTile: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    paddingVertical: 12,
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  actionTileText: { fontSize: 12, fontWeight: '600', color: COLORS.textPrimary },
  historyCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 8 },
  emptyHistory: { fontSize: 13, color: COLORS.textMuted },
  scanRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  scanDate: { fontSize: 14, fontWeight: '600', color: COLORS.textPrimary },
  scanStatus: { fontSize: 12, color: COLORS.primary },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    height: 50,
    borderRadius: RADIUS.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primaryBtnText: { color: COLORS.textOnPrimary, fontSize: 16, fontWeight: '700' },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: SPACING.xl,
  },
  modalTitle: { fontSize: 20, fontWeight: '700', color: COLORS.textPrimary },
  modalSubtitle: { fontSize: 14, color: COLORS.textSecondary, marginTop: 4, marginBottom: SPACING.md },
  typeRow: { flexDirection: 'row', gap: 8, marginBottom: SPACING.md },
  typeChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
  },
  typeChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  typeText: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  typeTextActive: { color: COLORS.textOnPrimary },
  modalInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    height: 46,
    fontSize: 15,
    marginBottom: SPACING.md,
  },
  modalBtns: { flexDirection: 'row', gap: 12, marginTop: SPACING.sm },
  cancelBtn: {
    flex: 1,
    height: 48,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelBtnText: { fontSize: 15, fontWeight: '600', color: COLORS.textSecondary },
  confirmBtn: {
    flex: 1,
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.textOnPrimary },
});
