import React, { useMemo } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useInventory } from '@/context/InventoryContext';
import { COLORS, RADIUS, SPACING } from '@/theme/colors';
import { StockMovement } from '@/types/models';
import { formatDateTime } from '@/utils/formatters';

export default function StockMovementsScreen() {
  const { productId } = useLocalSearchParams<{ productId?: string }>();
  const { stockMovements } = useInventory();

  const filtered = useMemo(
    () =>
      productId
        ? stockMovements.filter((m) => m.productId === productId)
        : stockMovements,
    [stockMovements, productId]
  );

  const renderItem = ({ item }: { item: StockMovement }) => {
    const isIn = item.movementType === 'stock_in';
    const isOut = item.movementType === 'stock_out';
    const badgeColor = isIn ? COLORS.success : isOut ? COLORS.danger : COLORS.warning;
    const badgeBg = isIn ? COLORS.successBg : isOut ? COLORS.dangerBg : COLORS.warningBg;

    return (
      <View style={styles.card}>
        <View style={[styles.iconBox, { backgroundColor: badgeBg }]}>
          <Ionicons
            name={isIn ? 'arrow-down' : isOut ? 'arrow-up' : 'sync'}
            size={20}
            color={badgeColor}
          />
        </View>
        <View style={styles.flex}>
          <Text style={styles.productName}>{item.productName || 'Product'}</Text>
          <Text style={styles.meta}>
            {item.previousQuantity} → {item.newQuantity} ({item.note})
          </Text>
          <Text style={styles.date}>{formatDateTime(item.createdAt)}</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: badgeBg }]}>
          <Text style={[styles.badgeText, { color: badgeColor }]}>
            {isIn ? `+${item.quantity}` : isOut ? `-${item.quantity}` : `=${item.newQuantity}`}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={renderItem}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="swap-vertical-outline" size={48} color={COLORS.textMuted} />
            <Text style={styles.emptyText}>No stock movements recorded yet.</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  flex: { flex: 1 },
  list: { padding: SPACING.lg, gap: SPACING.sm },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  productName: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  meta: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  date: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.full },
  badgeText: { fontSize: 13, fontWeight: '700' },
  empty: { alignItems: 'center', paddingVertical: 64 },
  emptyText: { fontSize: 14, color: COLORS.textMuted, marginTop: SPACING.sm },
});
