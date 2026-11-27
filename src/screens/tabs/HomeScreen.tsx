import React from 'react';
import {
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { CompositeNavigationProp } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useAuth } from '../../context/AuthContext';
import { useInventory } from '../../context/InventoryContext';
import { COLORS, RADIUS, SPACING } from '../../theme/colors';
import { MainTabParamList, RootStackParamList } from '../../types/models';
import { formatCurrency, formatRelativeTime } from '../../utils/formatters';

type NavProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainTabParamList, 'Home'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export const HomeScreen: React.FC = () => {
  const navigation = useNavigation<NavProp>();
  const { profile } = useAuth();
  const { stats, scanHistory } = useInventory();

  const recentScans = scanHistory.slice(0, 4);
  const displayName = profile?.name || 'Inventory Manager';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <Ionicons name="barcode-outline" size={28} color={COLORS.textOnPrimary} />
          <Text style={styles.brandTitle}>Scanqivo</Text>
        </View>
        <TouchableOpacity
          style={styles.settingsBtn}
          onPress={() => navigation.navigate('Profile')}
        >
          <Ionicons name="settings-outline" size={22} color={COLORS.textOnPrimary} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.greetingCard}>
          <View style={styles.avatarCircle}>
            <Ionicons name="person" size={24} color={COLORS.primary} />
          </View>
          <View style={styles.flex}>
            <Text style={styles.greetingTitle}>Hello, {displayName}!</Text>
            <Text style={styles.greetingSub}>
              Inventory Value: {formatCurrency(stats.totalValue)}
            </Text>
          </View>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: COLORS.warningBg }]}>
              <Ionicons name="cube" size={20} color={COLORS.warning} />
            </View>
            <Text style={styles.statNumber}>{stats.totalProducts}</Text>
            <Text style={styles.statLabel}>Products</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: COLORS.successBg }]}>
              <Ionicons name="scan" size={20} color={COLORS.primary} />
            </View>
            <Text style={styles.statNumber}>{stats.totalScans}</Text>
            <Text style={styles.statLabel}>Total Scans</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: COLORS.successBg }]}>
              <Ionicons name="checkmark-circle" size={20} color={COLORS.primary} />
            </View>
            <Text style={styles.statNumber}>{stats.foundRate}%</Text>
            <Text style={styles.statLabel}>Found</Text>
          </View>

          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: COLORS.infoBg }]}>
              <Ionicons name="time" size={20} color={COLORS.info} />
            </View>
            <Text style={styles.statNumber}>{stats.todayScans}</Text>
            <Text style={styles.statLabel}>Today Scans</Text>
          </View>
        </View>

        <TouchableOpacity
          style={styles.scanCta}
          activeOpacity={0.9}
          onPress={() => navigation.navigate('Scanner')}
        >
          <Ionicons name="barcode-outline" size={24} color={COLORS.textOnPrimary} />
          <Text style={styles.scanCtaText}>Scan Product</Text>
        </TouchableOpacity>

        {stats.lowStockCount > 0 ? (
          <TouchableOpacity
            style={styles.alertBanner}
            onPress={() => navigation.navigate('Products')}
          >
            <Ionicons name="warning" size={20} color={COLORS.warning} />
            <Text style={styles.alertText}>
              {stats.lowStockCount} product{stats.lowStockCount > 1 ? 's are' : ' is'} running low on stock
            </Text>
            <Ionicons name="chevron-forward" size={18} color={COLORS.warning} />
          </TouchableOpacity>
        ) : null}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>
          <TouchableOpacity onPress={() => navigation.navigate('History')}>
            <Text style={styles.seeAll}>See all &gt;</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.activityCard}>
          {recentScans.length === 0 ? (
            <Text style={styles.emptyActivity}>
              No recent scans yet. Tap &quot;Scan Product&quot; to get started.
            </Text>
          ) : (
            recentScans.map((item, idx) => {
              const found = item.result === 'found';
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.activityRow, idx > 0 && styles.activityBorder]}
                  onPress={() => {
                    if (item.productId) {
                      navigation.navigate('ProductDetails', { productId: item.productId });
                    }
                  }}
                >
                  <View style={styles.thumbBox}>
                    {item.productImageUrl ? (
                      <Image source={{ uri: item.productImageUrl }} style={styles.thumbImg} />
                    ) : (
                      <Ionicons
                        name={item.scanType === 'qr' ? 'qr-code-outline' : 'barcode-outline'}
                        size={22}
                        color={COLORS.textSecondary}
                      />
                    )}
                  </View>
                  <View style={styles.flex}>
                    <Text style={styles.activityTitle} numberOfLines={1}>
                      {item.productName || item.scannedValue}
                    </Text>
                    <Text style={styles.activityMeta}>
                      {found ? 'Found' : 'Not Found'} • {formatRelativeTime(item.scannedAt)}
                    </Text>
                  </View>
                  <Ionicons
                    name={found ? 'checkmark-circle' : 'alert-circle'}
                    size={22}
                    color={found ? COLORS.success : COLORS.danger}
                  />
                </TouchableOpacity>
              );
            })
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  flex: { flex: 1 },
  header: {
    backgroundColor: COLORS.primaryDark,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandTitle: { fontSize: 22, fontWeight: '800', color: COLORS.textOnPrimary },
  settingsBtn: {
    padding: 6,
    borderRadius: RADIUS.full,
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  content: { padding: SPACING.lg, paddingBottom: 32 },
  greetingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  avatarCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  greetingTitle: { fontSize: 17, fontWeight: '700', color: COLORS.textPrimary },
  greetingSub: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  statCard: {
    width: '47%',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 1,
  },
  statIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  statNumber: { fontSize: 22, fontWeight: '800', color: COLORS.textPrimary },
  statLabel: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  scanCta: {
    backgroundColor: COLORS.primary,
    height: 54,
    borderRadius: RADIUS.full,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    elevation: 3,
    marginBottom: SPACING.md,
  },
  scanCtaText: { color: COLORS.textOnPrimary, fontSize: 17, fontWeight: '700' },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.warningBg,
    padding: SPACING.md,
    borderRadius: RADIUS.md,
    gap: 8,
    marginBottom: SPACING.md,
  },
  alertText: { flex: 1, fontSize: 13, fontWeight: '600', color: COLORS.warning },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  seeAll: { fontSize: 13, fontWeight: '600', color: COLORS.primary },
  activityCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyActivity: { fontSize: 13, color: COLORS.textMuted, textAlign: 'center', paddingVertical: 12 },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
  },
  activityBorder: { borderTopWidth: 1, borderTopColor: COLORS.divider },
  thumbBox: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.sm,
    backgroundColor: COLORS.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  thumbImg: { width: '100%', height: '100%' },
  activityTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  activityMeta: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
});
