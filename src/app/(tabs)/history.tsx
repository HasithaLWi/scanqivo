import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useInventory } from '@/context/InventoryContext';
import { COLORS, RADIUS, SPACING } from '@/theme/colors';
import { ScanHistoryItem } from '@/types/models';
import { formatRelativeTime } from '@/utils/formatters';

type FilterType = 'all' | 'barcode' | 'qr';

export default function HistoryScreen() {
  const { scanHistory } = useInventory();
  const [filter, setFilter] = useState<FilterType>('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return scanHistory;
    return scanHistory.filter((item) => item.scanType === filter);
  }, [scanHistory, filter]);

  const renderItem = ({ item }: { item: ScanHistoryItem }) => {
    const found = item.result === 'found';
    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.8}
        onPress={() => {
          if (item.productId) {
            router.push(`/products/${item.productId}`);
          } else {
            router.push({
              pathname: '/products/form',
              params: { prefillBarcode: item.scannedValue },
            });
          }
        }}
      >
        <View style={styles.thumbBox}>
          {item.productImageUrl ? (
            <Image source={{ uri: item.productImageUrl }} style={styles.thumbImg} />
          ) : (
            <Ionicons
              name={item.scanType === 'qr' ? 'qr-code-outline' : 'barcode-outline'}
              size={24}
              color={COLORS.textSecondary}
            />
          )}
        </View>

        <View style={styles.flex}>
          <Text style={styles.title} numberOfLines={1}>
            {item.productName || 'Unknown Code'}
          </Text>
          <Text style={styles.code}>{item.scannedValue}</Text>
          <Text style={styles.time}>{formatRelativeTime(item.scannedAt)}</Text>
        </View>

        <Text style={[styles.statusText, { color: found ? COLORS.success : COLORS.danger }]}>
          {found ? 'Found' : 'Not Found'}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.filterRow}>
        {(
          [
            { key: 'all', label: 'All' },
            { key: 'barcode', label: 'Barcode' },
            { key: 'qr', label: 'QR Code' },
          ] as { key: FilterType; label: string }[]
        ).map((tab) => {
          const active = filter === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => setFilter(tab.key)}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{tab.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        renderItem={renderItem}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="scan-outline" size={52} color={COLORS.textMuted} />
            <Text style={styles.emptyTitle}>No scan records yet</Text>
            <Text style={styles.emptySub}>
              Every barcode or QR code you scan will appear here.
            </Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  flex: { flex: 1 },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  chip: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  chipTextActive: { color: COLORS.textOnPrimary },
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
  thumbBox: {
    width: 48,
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  thumbImg: { width: '100%', height: '100%' },
  title: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  code: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  time: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  statusText: { fontSize: 13, fontWeight: '700' },
  empty: { alignItems: 'center', paddingVertical: 64, paddingHorizontal: SPACING.xl },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary, marginTop: SPACING.md },
  emptySub: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', marginTop: 6 },
});
