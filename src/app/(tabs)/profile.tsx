import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { useInventory } from '@/context/InventoryContext';
import { COLORS, RADIUS, SPACING } from '@/theme/colors';
import {
  formatProductQuotaLabel,
  getStockAccessBadgeInfo,
  getStockAccessStatus,
} from '@/utils/accountAccess';
import { formatCurrency } from '@/utils/formatters';

export default function ProfileScreen() {
  const { profile, user, updateDisplayName, logout, loading } = useAuth();
  const { stats } = useInventory();
  const accessBadge = getStockAccessBadgeInfo(getStockAccessStatus(profile));
  const accessColors =
    accessBadge.tone === 'success'
      ? { bg: COLORS.primaryLight, text: COLORS.primaryDark }
      : accessBadge.tone === 'danger'
        ? { bg: COLORS.dangerBg, text: COLORS.danger }
        : { bg: COLORS.warningBg, text: COLORS.warning };

  const [editing, setEditing] = useState(false);
  const [nameInput, setNameInput] = useState(profile?.name || '');

  const handleSaveName = async () => {
    if (!nameInput.trim()) {
      Alert.alert('Validation', 'Name cannot be empty.');
      return;
    }
    try {
      await updateDisplayName(nameInput);
      setEditing(false);
    } catch (err) {
      Alert.alert('Update Failed', (err as Error).message);
    }
  };

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out of Scanqivo?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: logout },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={38} color={COLORS.primary} />
        </View>

        {editing ? (
          <View style={styles.editRow}>
            <TextInput
              style={styles.nameInput}
              value={nameInput}
              onChangeText={setNameInput}
              placeholder="Your name"
            />
            <TouchableOpacity style={styles.saveSmallBtn} onPress={handleSaveName}>
              {loading ? (
                <ActivityIndicator size="small" color={COLORS.textOnPrimary} />
              ) : (
                <Text style={styles.saveSmallText}>Save</Text>
              )}
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.nameRow}>
            <Text style={styles.name}>{profile?.name || 'Inventory Manager'}</Text>
            <TouchableOpacity
              onPress={() => {
                setNameInput(profile?.name || '');
                setEditing(true);
              }}
            >
              <Ionicons name="pencil" size={18} color={COLORS.primary} />
            </TouchableOpacity>
          </View>
        )}

        <Text style={styles.email}>{user?.email}</Text>
        <View style={styles.badgeRow}>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>Owner Account</Text>
          </View>
          <View style={[styles.roleBadge, { backgroundColor: accessColors.bg }]}>
            <Text style={[styles.roleText, { color: accessColors.text }]}>
              {accessBadge.label}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.sectionTitle}>Inventory Summary</Text>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Product Quota</Text>
          <Text style={styles.summaryValue}>
            {formatProductQuotaLabel(profile, stats.totalProducts)}
          </Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Total Products</Text>
          <Text style={styles.summaryValue}>{stats.totalProducts}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Total Units in Stock</Text>
          <Text style={styles.summaryValue}>{stats.totalQuantity}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Total Inventory Value</Text>
          <Text style={[styles.summaryValue, { color: COLORS.primary }]}>
            {formatCurrency(stats.totalValue)}
          </Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.menuBtn}
        onPress={() => router.push('/products/categories')}
      >
        <Ionicons name="pricetags-outline" size={20} color={COLORS.textPrimary} />
        <Text style={styles.menuBtnText}>Manage Categories</Text>
        <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.menuBtn}
        onPress={() => router.push('/products/movements')}
      >
        <Ionicons name="swap-vertical-outline" size={20} color={COLORS.textPrimary} />
        <Text style={styles.menuBtnText}>View All Stock Movements</Text>
        <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
      </TouchableOpacity>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color={COLORS.danger} />
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, gap: SPACING.md },
  profileCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { fontSize: 20, fontWeight: '800', color: COLORS.textPrimary },
  editRow: { flexDirection: 'row', alignItems: 'center', gap: 8, width: '100%' },
  nameInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    height: 42,
  },
  saveSmallBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    height: 42,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveSmallText: { color: COLORS.textOnPrimary, fontWeight: '700' },
  email: { fontSize: 14, color: COLORS.textSecondary, marginTop: 4 },
  badgeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: SPACING.sm,
  },
  roleBadge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  roleText: { fontSize: 12, fontWeight: '700', color: COLORS.primaryDark },
  summaryCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryLabel: { fontSize: 14, color: COLORS.textSecondary },
  summaryValue: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  menuBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  menuBtnText: { flex: 1, fontSize: 15, fontWeight: '600', color: COLORS.textPrimary },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.dangerBg,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: 8,
    marginTop: SPACING.sm,
  },
  logoutText: { fontSize: 15, fontWeight: '700', color: COLORS.danger },
});
