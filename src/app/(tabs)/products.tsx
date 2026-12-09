import React, { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useInventory } from '@/context/InventoryContext';
import { COLORS, RADIUS, SPACING } from '@/theme/colors';
import { Product } from '@/types/models';
import { getProductLimitReachedMessage } from '@/utils/accountAccess';
import { formatCurrency } from '@/utils/formatters';

const PAGE_SIZE = 20;

export default function ProductsScreen() {
  const { products, categories: storedCategories, loading, productLimit, limitReached } =
    useInventory();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const filterKey = `${selectedCategory}::${search.trim().toLowerCase()}`;
  const [pagination, setPagination] = useState<{ key: string; limit: number }>({
    key: 'All::',
    limit: PAGE_SIZE,
  });

  const categories = useMemo(() => {
    const set = new Set<string>(['All']);
    for (const c of storedCategories) {
      if (c.name) set.add(c.name);
    }
    for (const p of products) {
      if (p.category) set.add(p.category);
    }
    return Array.from(set);
  }, [products, storedCategories]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.barcode.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [products, search, selectedCategory]);

  const currentLimit = pagination.key === filterKey ? pagination.limit : PAGE_SIZE;

  const paginatedProducts = useMemo(
    () => filteredProducts.slice(0, currentLimit),
    [filteredProducts, currentLimit]
  );

  const hasMore = paginatedProducts.length < filteredProducts.length;

  const loadMore = () => {
    if (!hasMore) return;
    setPagination((prev) => ({
      key: filterKey,
      limit: (prev.key === filterKey ? prev.limit : PAGE_SIZE) + PAGE_SIZE,
    }));
  };

  const renderProduct = ({ item }: { item: Product }) => {
    const isLowStock = item.quantity <= item.lowStockThreshold;
    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.85}
        onPress={() => router.push(`/products/${item.id}`)}
      >
        <View style={styles.imageBox}>
          {item.imageUrl ? (
            <Image source={{ uri: item.imageUrl }} style={styles.image} resizeMode="cover" />
          ) : (
            <Ionicons name="cube-outline" size={44} color={COLORS.textMuted} />
          )}
          <View
            style={[
              styles.qtyBadge,
              { backgroundColor: isLowStock ? COLORS.warningBg : COLORS.successBg },
            ]}
          >
            <Text
              style={[
                styles.qtyBadgeText,
                { color: isLowStock ? COLORS.warning : COLORS.primaryDark },
              ]}
            >
              {item.quantity} left
            </Text>
          </View>
        </View>

        <View style={styles.cardBody}>
          <Text style={styles.productName} numberOfLines={1}>
            {item.name}
          </Text>
          <Text style={styles.productCategory} numberOfLines={1}>
            {item.category}
          </Text>
          <Text style={styles.productPrice}>{formatCurrency(item.price)}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchSection}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={18} color={COLORS.textMuted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search products or barcode..."
            placeholderTextColor={COLORS.textMuted}
            value={search}
            onChangeText={setSearch}
          />
          {search ? (
            <TouchableOpacity onPress={() => setSearch('')}>
              <Ionicons name="close-circle" size={18} color={COLORS.textMuted} />
            </TouchableOpacity>
          ) : null}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {categories.map((cat) => {
            const active = cat === selectedCategory;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>{cat}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {productLimit !== null ? (
          <View style={[styles.quotaBar, limitReached && styles.quotaBarFull]}>
            <Ionicons
              name={limitReached ? 'alert-circle-outline' : 'layers-outline'}
              size={14}
              color={limitReached ? COLORS.danger : COLORS.primaryDark}
            />
            <Text style={[styles.quotaText, limitReached && styles.quotaTextFull]}>
              {limitReached
                ? `Product limit reached (${products.length} / ${productLimit})`
                : `Product quota: ${products.length} / ${productLimit} used`}
            </Text>
          </View>
        ) : null}
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={paginatedProducts}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={5}
          onEndReached={loadMore}
          onEndReachedThreshold={0.4}
          renderItem={renderProduct}
          ListFooterComponent={
            filteredProducts.length > PAGE_SIZE ? (
              <View style={styles.footerWrap}>
                <Text style={styles.footerCount}>
                  Showing {paginatedProducts.length} of {filteredProducts.length} products
                </Text>
                {hasMore ? (
                  <TouchableOpacity style={styles.loadMoreBtn} onPress={loadMore}>
                    <Text style={styles.loadMoreText}>Load More</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            ) : undefined
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="cube-outline" size={56} color={COLORS.textMuted} />
              <Text style={styles.emptyTitle}>No products found</Text>
              <Text style={styles.emptySubtitle}>
                Tap the + button below or scan a barcode to add your first product.
              </Text>
            </View>
          }
        />
      )}

      <TouchableOpacity
        style={[styles.fab, limitReached && styles.fabDisabled]}
        activeOpacity={0.9}
        onPress={() => {
          if (limitReached && productLimit !== null) {
            Alert.alert('Product Limit Reached', getProductLimitReachedMessage(productLimit));
            return;
          }
          router.push('/products/form');
        }}
      >
        <Ionicons name="add" size={30} color={COLORS.textOnPrimary} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  searchSection: {
    backgroundColor: COLORS.surface,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.sm,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: RADIUS.md,
    marginHorizontal: SPACING.lg,
    paddingHorizontal: SPACING.md,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  chipRow: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.surfaceAlt,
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
  listContent: {
    padding: SPACING.md,
    paddingBottom: 96,
  },
  row: {
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  card: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 2,
  },
  imageBox: {
    height: 120,
    backgroundColor: COLORS.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  qtyBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  qtyBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },
  cardBody: {
    padding: SPACING.md,
  },
  productName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  productCategory: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  productPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
    marginTop: 6,
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
    paddingHorizontal: SPACING.xl,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginTop: SPACING.md,
  },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 6,
  },
  footerWrap: {
    alignItems: 'center',
    paddingVertical: SPACING.md,
    gap: SPACING.sm,
  },
  footerCount: {
    fontSize: 12,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  loadMoreBtn: {
    paddingHorizontal: 18,
    paddingVertical: 8,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primaryLight,
  },
  loadMoreText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },
  fabDisabled: {
    backgroundColor: COLORS.textMuted,
  },
  quotaBar: {
    marginTop: SPACING.sm,
    marginHorizontal: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: SPACING.sm,
    paddingVertical: 6,
    borderRadius: RADIUS.sm,
  },
  quotaBarFull: {
    backgroundColor: COLORS.dangerBg,
  },
  quotaText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  quotaTextFull: {
    color: COLORS.danger,
  },
});
