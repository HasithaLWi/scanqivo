import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import QRCode from 'react-native-qrcode-svg';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useInventory } from '@/context/InventoryContext';
import { DEFAULT_CATEGORIES } from '@/services/categoryService';
import { COLORS, RADIUS, SPACING } from '@/theme/colors';
import { getProductLimitReachedMessage } from '@/utils/accountAccess';
import {
  QrCodeSvgRef,
  generateUniqueQrValue,
  saveQrCodeToGallery,
  shareQrCodeRef,
} from '@/utils/qrShare';

export default function ProductFormScreen() {
  const { productId, prefillBarcode, prefillBarcodeType } = useLocalSearchParams<{
    productId?: string;
    prefillBarcode?: string;
    prefillBarcodeType?: string;
  }>();
  const {
    products,
    categories,
    productLimit,
    limitReached,
    getProductById,
    addProduct,
    editProduct,
    addCategory,
    pendingFormScan,
    setPendingFormScan,
  } = useInventory();

  const existing = productId ? getProductById(productId) : undefined;
  const isEditing = Boolean(existing);
  const blockedByLimit = !isEditing && limitReached && productLimit !== null;

  const categoryOptions = useMemo(() => {
    const names =
      categories.length > 0 ? categories.map((c) => c.name) : [...DEFAULT_CATEGORIES];
    if (existing?.category && !names.includes(existing.category)) {
      names.push(existing.category);
    }
    return names;
  }, [categories, existing?.category]);

  const existingCodes = useMemo(
    () => new Set(products.map((p) => p.barcode)),
    [products]
  );
  const qrRef = useRef<QrCodeSvgRef | null>(null);

  const [name, setName] = useState(existing?.name ?? '');
  const [barcode, setBarcode] = useState(existing?.barcode ?? prefillBarcode ?? '');
  const [barcodeType, setBarcodeType] = useState(
    existing?.barcodeType ?? prefillBarcodeType ?? 'ean13'
  );
  const [category, setCategory] = useState(existing?.category ?? 'General');
  const [price, setPrice] = useState(existing ? String(existing.price) : '');
  const [quantity, setQuantity] = useState(existing ? String(existing.quantity) : '1');
  const [lowStockThreshold, setLowStockThreshold] = useState(
    existing ? String(existing.lowStockThreshold) : '5'
  );
  const [description, setDescription] = useState(existing?.description ?? '');
  const [localImageUri, setLocalImageUri] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [addingCategory, setAddingCategory] = useState(false);

  useEffect(() => {
    if (prefillBarcode) setBarcode(prefillBarcode);
    if (prefillBarcodeType) setBarcodeType(prefillBarcodeType);
  }, [prefillBarcode, prefillBarcodeType]);

  useEffect(() => {
    if (pendingFormScan) {
      setBarcode(pendingFormScan.barcode);
      setBarcodeType(pendingFormScan.barcodeType);
      setPendingFormScan(null);
    }
  }, [pendingFormScan, setPendingFormScan]);

  const pickImage = async (fromCamera: boolean) => {
    try {
      if (fromCamera) {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          Alert.alert('Permission needed', 'Camera permission is required to take product photos.');
          return;
        }
        const res = await ImagePicker.launchCameraAsync({
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.7,
        });
        if (!res.canceled && res.assets[0]) {
          setLocalImageUri(res.assets[0].uri);
        }
      } else {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
          Alert.alert('Permission needed', 'Gallery permission is required to choose photos.');
          return;
        }
        const res = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          aspect: [1, 1],
          quality: 0.7,
        });
        if (!res.canceled && res.assets[0]) {
          setLocalImageUri(res.assets[0].uri);
        }
      }
    } catch (err) {
      Alert.alert('Image Error', (err as Error).message);
    }
  };

  const handleSave = async () => {
    if (blockedByLimit && productLimit !== null) {
      Alert.alert('Product Limit Reached', getProductLimitReachedMessage(productLimit));
      return;
    }
    if (!name.trim()) {
      Alert.alert('Validation', 'Product name is required.');
      return;
    }
    if (!barcode.trim()) {
      Alert.alert('Validation', 'Barcode or code value is required.');
      return;
    }
    const parsedPrice = Number(price);
    const parsedQty = Number(quantity);
    const parsedThreshold = Number(lowStockThreshold);

    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      Alert.alert('Validation', 'Please enter a valid price.');
      return;
    }
    if (Number.isNaN(parsedQty) || parsedQty < 0) {
      Alert.alert('Validation', 'Please enter a valid quantity.');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        barcode: barcode.trim(),
        barcodeType,
        category: category.trim() || 'General',
        price: parsedPrice,
        quantity: Math.floor(parsedQty),
        lowStockThreshold: Number.isNaN(parsedThreshold) ? 5 : Math.max(0, Math.floor(parsedThreshold)),
        description: description.trim(),
      };

      if (isEditing && existing) {
        await editProduct(existing, payload, localImageUri);
        router.back();
      } else {
        const newId = await addProduct(payload, localImageUri);
        router.replace(`/products/${newId}`);
      }
    } catch (err) {
      Alert.alert('Save Failed', (err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const previewUri = localImageUri ?? existing?.imageUrl ?? null;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <Stack.Screen options={{ title: isEditing ? 'Edit Product' : 'Add Product' }} />

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {blockedByLimit && productLimit !== null ? (
          <View style={styles.limitBanner}>
            <Ionicons name="alert-circle-outline" size={20} color={COLORS.danger} />
            <Text style={styles.limitBannerText}>
              {getProductLimitReachedMessage(productLimit)}
            </Text>
          </View>
        ) : null}

        <View style={styles.imageSection}>
          <View style={styles.imagePreview}>
            {previewUri ? (
              <Image source={{ uri: previewUri }} style={styles.previewImg} />
            ) : (
              <Ionicons name="image-outline" size={44} color={COLORS.textMuted} />
            )}
          </View>
          <View style={styles.imageBtns}>
            <TouchableOpacity style={styles.secondaryBtn} onPress={() => pickImage(true)}>
              <Ionicons name="camera-outline" size={18} color={COLORS.primary} />
              <Text style={styles.secondaryBtnText}>Camera</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.secondaryBtn} onPress={() => pickImage(false)}>
              <Ionicons name="images-outline" size={18} color={COLORS.primary} />
              <Text style={styles.secondaryBtnText}>Gallery</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.label}>Product Name *</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Logitech Wireless Mouse"
          placeholderTextColor={COLORS.textMuted}
          value={name}
          onChangeText={setName}
        />

        <Text style={styles.label}>Barcode / QR Value *</Text>
        <View style={styles.barcodeRow}>
          <TextInput
            style={[styles.input, styles.flex]}
            placeholder="Scan, type, or tap New QR"
            placeholderTextColor={COLORS.textMuted}
            value={barcode}
            onChangeText={setBarcode}
          />
          <TouchableOpacity
            style={styles.generateInlineBtn}
            onPress={() => {
              setBarcode(generateUniqueQrValue(existingCodes));
              setBarcodeType('qr');
            }}
          >
            <Ionicons name="qr-code-outline" size={18} color={COLORS.primaryDark} />
            <Text style={styles.generateInlineText}>New QR</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.scanInlineBtn}
            onPress={() => router.push({ pathname: '/scanner', params: { returnToForm: 'true' } })}
          >
            <Ionicons name="scan-outline" size={20} color={COLORS.textOnPrimary} />
          </TouchableOpacity>
        </View>

        {barcode.trim() && barcodeType.includes('qr') ? (
          <View style={styles.qrPreviewCard}>
            <View style={styles.qrBox}>
              <QRCode
                value={barcode.trim()}
                size={110}
                quietZone={10}
                color={COLORS.textPrimary}
                backgroundColor="#FFFFFF"
                getRef={(ref) => {
                  qrRef.current = ref;
                }}
              />
            </View>
            <View style={styles.qrPreviewInfo}>
              <Text style={styles.qrPreviewTitle}>Unique Product QR</Text>
              <Text style={styles.qrPreviewCode} numberOfLines={1}>
                {barcode.trim()}
              </Text>
              <View style={styles.qrPreviewActions}>
                <TouchableOpacity
                  style={styles.qrSmallBtn}
                  onPress={() => {
                    setBarcode(generateUniqueQrValue(existingCodes));
                    setBarcodeType('qr');
                  }}
                >
                  <Ionicons name="refresh" size={15} color={COLORS.primaryDark} />
                  <Text style={styles.qrSmallBtnText}>Regenerate</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.qrSmallBtn}
                  onPress={() => void saveQrCodeToGallery(qrRef.current, `scanqivo_${barcode.trim()}`)}
                >
                  <Ionicons name="download-outline" size={15} color={COLORS.primaryDark} />
                  <Text style={styles.qrSmallBtnText}>Save</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.qrSmallBtn}
                  onPress={() =>
                    shareQrCodeRef(
                      qrRef.current,
                      name.trim() || 'New Product',
                      barcode.trim(),
                      `scanqivo_${barcode.trim()}`
                    )
                  }
                >
                  <Ionicons name="share-outline" size={15} color={COLORS.primaryDark} />
                  <Text style={styles.qrSmallBtnText}>Share</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ) : null}

        <View style={styles.catHeaderRow}>
          <Text style={styles.label}>Category</Text>
          <TouchableOpacity onPress={() => router.push('/products/categories')}>
            <Text style={styles.manageCatLink}>Manage</Text>
          </TouchableOpacity>
        </View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {categoryOptions.map((cat) => {
            const active = category === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setCategory(cat)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat}</Text>
              </TouchableOpacity>
            );
          })}
          <TouchableOpacity
            style={styles.newCatChip}
            onPress={() => setShowNewCategory((prev) => !prev)}
          >
            <Ionicons name={showNewCategory ? 'close' : 'add'} size={16} color={COLORS.primaryDark} />
            <Text style={styles.newCatChipText}>{showNewCategory ? 'Cancel' : 'New'}</Text>
          </TouchableOpacity>
        </ScrollView>

        {showNewCategory ? (
          <View style={styles.inlineCatRow}>
            <TextInput
              style={[styles.input, styles.flex]}
              placeholder="Type new category name..."
              placeholderTextColor={COLORS.textMuted}
              value={newCategoryName}
              onChangeText={setNewCategoryName}
            />
            <TouchableOpacity
              style={[styles.inlineCatSaveBtn, addingCategory && styles.disabledBtn]}
              disabled={addingCategory}
              onPress={async () => {
                if (!newCategoryName.trim()) {
                  Alert.alert('Validation', 'Please enter a category name.');
                  return;
                }
                setAddingCategory(true);
                try {
                  const created = await addCategory(newCategoryName);
                  setCategory(created.name);
                  setNewCategoryName('');
                  setShowNewCategory(false);
                } catch (err) {
                  Alert.alert('Duplicate or Invalid Category', (err as Error).message);
                } finally {
                  setAddingCategory(false);
                }
              }}
            >
              {addingCategory ? (
                <ActivityIndicator size="small" color={COLORS.textOnPrimary} />
              ) : (
                <Text style={styles.inlineCatSaveText}>Add</Text>
              )}
            </TouchableOpacity>
          </View>
        ) : null}

        <View style={styles.row}>
          <View style={styles.half}>
            <Text style={styles.label}>Unit Price (LKR) *</Text>
            <TextInput
              style={styles.input}
              placeholder="0.00"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="decimal-pad"
              value={price}
              onChangeText={setPrice}
            />
          </View>
          <View style={styles.half}>
            <Text style={styles.label}>Quantity *</Text>
            <TextInput
              style={styles.input}
              placeholder="1"
              placeholderTextColor={COLORS.textMuted}
              keyboardType="number-pad"
              value={quantity}
              onChangeText={setQuantity}
            />
          </View>
        </View>

        <Text style={styles.label}>Low-Stock Alert Threshold</Text>
        <TextInput
          style={styles.input}
          placeholder="5"
          placeholderTextColor={COLORS.textMuted}
          keyboardType="number-pad"
          value={lowStockThreshold}
          onChangeText={setLowStockThreshold}
        />

        <Text style={styles.label}>Description</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Optional product notes or specifications..."
          placeholderTextColor={COLORS.textMuted}
          multiline
          numberOfLines={3}
          value={description}
          onChangeText={setDescription}
        />

        <TouchableOpacity
          style={[styles.saveBtn, (saving || blockedByLimit) && styles.disabledBtn]}
          onPress={handleSave}
          disabled={saving || blockedByLimit}
        >
          {saving ? (
            <ActivityIndicator color={COLORS.textOnPrimary} />
          ) : (
            <Text style={styles.saveBtnText}>
              {blockedByLimit
                ? 'Product Limit Reached'
                : isEditing
                  ? 'Save Changes'
                  : 'Add to Inventory'}
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.background },
  content: {
    padding: SPACING.lg,
    paddingBottom: 40,
  },
  limitBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.dangerBg,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.md,
  },
  limitBannerText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.danger,
    lineHeight: 18,
  },
  imageSection: {
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  imagePreview: {
    width: 120,
    height: 120,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  previewImg: {
    width: '100%',
    height: '100%',
  },
  imageBtns: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginTop: SPACING.sm,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primaryLight,
  },
  secondaryBtnText: {
    color: COLORS.primaryDark,
    fontSize: 13,
    fontWeight: '600',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 6,
    marginTop: SPACING.md,
  },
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
  textArea: {
    height: 90,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  barcodeRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  generateInlineBtn: {
    height: 46,
    paddingHorizontal: 12,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  generateInlineText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  scanInlineBtn: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qrPreviewCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    marginTop: SPACING.md,
  },
  qrBox: {
    padding: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.divider,
  },
  qrPreviewInfo: {
    flex: 1,
    gap: 4,
  },
  qrPreviewTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  qrPreviewCode: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  qrPreviewActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 6,
  },
  qrSmallBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  qrSmallBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  chipRow: {
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  chipTextActive: {
    color: COLORS.textOnPrimary,
  },
  catHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  manageCatLink: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 6,
  },
  newCatChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  newCatChipText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  inlineCatRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: SPACING.sm,
    alignItems: 'center',
  },
  inlineCatSaveBtn: {
    height: 46,
    paddingHorizontal: 16,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inlineCatSaveText: {
    color: COLORS.textOnPrimary,
    fontSize: 14,
    fontWeight: '700',
  },
  row: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  half: {
    flex: 1,
  },
  saveBtn: {
    backgroundColor: COLORS.primary,
    height: 52,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.xl,
  },
  disabledBtn: {
    opacity: 0.7,
  },
  saveBtnText: {
    color: COLORS.textOnPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
});
