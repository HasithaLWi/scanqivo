import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeBottomSheet } from '@/components/SafeBottomSheet';
import { useInventory } from '@/context/InventoryContext';
import { COLORS, RADIUS, SPACING } from '@/theme/colors';
import { Category } from '@/types/models';

export default function ManageCategoriesScreen() {
  const { categories, products, addCategory, renameCategory, removeCategory } = useInventory();
  const [newName, setNewName] = useState('');
  const [adding, setAdding] = useState(false);

  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [editName, setEditName] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const productCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const p of products) {
      const key = p.category || 'General';
      map[key] = (map[key] ?? 0) + 1;
    }
    return map;
  }, [products]);

  const handleCreate = async () => {
    if (!newName.trim()) {
      Alert.alert('Validation', 'Please enter a category name.');
      return;
    }
    setAdding(true);
    try {
      await addCategory(newName);
      setNewName('');
    } catch (err) {
      Alert.alert('Cannot Add Category', (err as Error).message);
    } finally {
      setAdding(false);
    }
  };

  const handleRename = async () => {
    if (!editingCat) return;
    if (!editName.trim()) {
      Alert.alert('Validation', 'Category name cannot be empty.');
      return;
    }
    setSavingEdit(true);
    try {
      await renameCategory(editingCat, editName);
      setEditingCat(null);
      setEditName('');
    } catch (err) {
      Alert.alert('Rename Failed', (err as Error).message);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = (item: Category) => {
    const count = productCounts[item.name] ?? 0;
    const msg =
      count > 0
        ? `Delete "${item.name}"? ${count} product${count > 1 ? 's' : ''} will be moved to "General".`
        : `Delete "${item.name}"?`;

    Alert.alert('Delete Category', msg, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await removeCategory(item);
          } catch (err) {
            Alert.alert('Delete Failed', (err as Error).message);
          }
        },
      },
    ]);
  };

  const renderCategory = ({ item }: { item: Category }) => {
    const count = productCounts[item.name] ?? 0;
    const isDefaultGeneral = item.nameLower === 'general';

    return (
      <View style={styles.card}>
        <View style={styles.iconBox}>
          <Ionicons name="pricetag-outline" size={20} color={COLORS.primary} />
        </View>
        <View style={styles.flex}>
          <Text style={styles.catName}>{item.name}</Text>
          <Text style={styles.catCount}>
            {count} product{count === 1 ? '' : 's'}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.actionBtn}
          onPress={() => {
            setEditingCat(item);
            setEditName(item.name);
          }}
        >
          <Ionicons name="create-outline" size={20} color={COLORS.info} />
        </TouchableOpacity>
        {!isDefaultGeneral ? (
          <TouchableOpacity style={styles.actionBtn} onPress={() => handleDelete(item)}>
            <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
          </TouchableOpacity>
        ) : null}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.addCard}>
        <Text style={styles.addLabel}>Add New Category (unique, case-insensitive)</Text>
        <View style={styles.addRow}>
          <TextInput
            style={styles.input}
            placeholder="e.g. Stationery"
            placeholderTextColor={COLORS.textMuted}
            value={newName}
            onChangeText={setNewName}
          />
          <TouchableOpacity
            style={[styles.addBtn, adding && styles.disabledBtn]}
            onPress={handleCreate}
            disabled={adding}
          >
            {adding ? (
              <ActivityIndicator size="small" color={COLORS.textOnPrimary} />
            ) : (
              <Text style={styles.addBtnText}>Add</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={categories}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={renderCategory}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="pricetags-outline" size={48} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>No categories yet. Add one above.</Text>
          </View>
        }
      />

      <Modal visible={Boolean(editingCat)} transparent animationType="slide">
        <View style={styles.modalBackdrop}>
          <SafeBottomSheet>
            <Text style={styles.modalTitle}>Rename Category</Text>
            <Text style={styles.modalSubtitle}>
              All linked products will automatically update to the new name.
            </Text>
            <TextInput
              style={styles.modalInput}
              value={editName}
              onChangeText={setEditName}
              placeholder="Category name"
              autoFocus
            />
            <View style={styles.modalBtns}>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setEditingCat(null)}
              >
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.confirmBtn}
                onPress={handleRename}
                disabled={savingEdit}
              >
                {savingEdit ? (
                  <ActivityIndicator color={COLORS.textOnPrimary} />
                ) : (
                  <Text style={styles.confirmBtnText}>Save</Text>
                )}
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
  addCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  addLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 8,
  },
  addRow: { flexDirection: 'row', gap: 8 },
  input: {
    flex: 1,
    height: 46,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.surfaceAlt,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  addBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledBtn: { opacity: 0.7 },
  addBtnText: { color: COLORS.textOnPrimary, fontSize: 15, fontWeight: '700' },
  list: { padding: SPACING.lg, gap: SPACING.sm },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catName: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  catCount: { fontSize: 12, color: COLORS.textMuted, marginTop: 2 },
  actionBtn: { padding: 8 },
  empty: { alignItems: 'center', paddingVertical: 64 },
  emptyText: { fontSize: 14, color: COLORS.textMuted, marginTop: SPACING.sm },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalTitle: { fontSize: 20, fontWeight: '700', color: COLORS.textPrimary },
  modalSubtitle: { fontSize: 13, color: COLORS.textSecondary, marginTop: 4, marginBottom: SPACING.md },
  modalInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    height: 46,
    fontSize: 15,
    marginBottom: SPACING.md,
  },
  modalBtns: { flexDirection: 'row', gap: 12 },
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
