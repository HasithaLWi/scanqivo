import React, { useEffect, useState } from 'react';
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
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useInventory } from '../../context/InventoryContext';
import { COLORS, RADIUS, SPACING } from '../../theme/colors';
import { RootStackParamList } from '../../types/models';

type Props = NativeStackScreenProps<RootStackParamList, 'ProductForm'>;

const PRESET_CATEGORIES = ['Electronics', 'Beverage', 'Accessories', 'Grocery', 'General'];

export const ProductFormScreen: React.FC<Props> = ({ navigation, route }) => {
  const { productId, prefillBarcode, prefillBarcodeType } = route.params ?? {};
  const { getProductById, addProduct, editProduct } = useInventory();

  const existing = productId ? getProductById(productId) : undefined;
  const isEditing = Boolean(existing);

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

  useEffect(() => {
    if (prefillBarcode) setBarcode(prefillBarcode);
    if (prefillBarcodeType) setBarcodeType(prefillBarcodeType);
  }, [prefillBarcode, prefillBarcodeType]);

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
        navigation.goBack();
      } else {
        const newId = await addProduct(payload, localImageUri);
        navigation.replace('ProductDetails', { productId: newId });
      }
    } catch (err) {
      Alert.alert('Save Failed', (err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const previewUri = localImageUri ?? existing?.imageUrl ?? null;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
          <Ionicons name="arrow-back" size={22} color={COLORS.textOnPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{isEditing ? 'Edit Product' : 'Add Product'}</Text>
        <View style={styles.iconBtn} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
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
              placeholder="e.g. 4891234567890"
              placeholderTextColor={COLORS.textMuted}
              value={barcode}
              onChangeText={setBarcode}
            />
            <TouchableOpacity
              style={styles.scanInlineBtn}
              onPress={() => navigation.navigate('Scanner', { returnToForm: true })}
            >
              <Ionicons name="barcode-outline" size={22} color={COLORS.textOnPrimary} />
            </TouchableOpacity>
          </View>

          <Text style={styles.label}>Category</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
          >
            {PRESET_CATEGORIES.map((cat) => {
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
          </ScrollView>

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
            style={[styles.saveBtn, saving && styles.disabledBtn]}
            onPress={handleSave}
            disabled={saving}
          >
            {saving ? (
              <ActivityIndicator color={COLORS.textOnPrimary} />
            ) : (
              <Text style={styles.saveBtnText}>
                {isEditing ? 'Save Changes' : 'Add to Inventory'}
              </Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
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
  iconBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textOnPrimary,
  },
  content: {
    padding: SPACING.lg,
    paddingBottom: 40,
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
  scanInlineBtn: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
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
