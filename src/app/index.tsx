import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Network from 'expo-network';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { useInventory } from '@/context/InventoryContext';
import { useAppNetwork } from '@/context/NetworkContext';
import { usePosCompanion } from '@/context/PosCompanionContext';
import {
  getAutoOpenStockManager,
  setAutoOpenStockManager,
} from '@/storage/appPreferences';
import { COLORS, RADIUS, SPACING } from '@/theme/colors';
import {
  formatProductQuotaLabel,
  getStockAccessStatus,
  isStockManagerApproved,
} from '@/utils/accountAccess';

export default function WorkspaceHubScreen() {
  const insets = useSafeAreaInsets();
  const { choose } = useLocalSearchParams<{ choose?: string }>();
  const { profile } = useAuth();
  const { stats } = useInventory();
  const { config: posConfig, status: posStatus } = usePosCompanion();
  const { isStockBlocked, blockTitle, blockMessage, retryConnection } = useAppNetwork();

  const stockApproved = isStockManagerApproved(profile);
  const accessStatus = getStockAccessStatus(profile);
  const needsApproval = !isStockBlocked && !stockApproved;

  const [checkingPref, setCheckingPref] = useState(choose !== 'true');
  const [autoOpenStock, setAutoOpenStock] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const [enabled, netState] = await Promise.all([
        getAutoOpenStockManager(),
        Network.getNetworkStateAsync().catch(() => null),
      ]);
      if (!active) return;
      setAutoOpenStock(enabled);
      const offline = netState
        ? netState.isConnected === false || netState.isInternetReachable === false
        : false;
      if (enabled && choose !== 'true' && !offline && stockApproved) {
        router.replace('/(tabs)/home');
        return;
      }
      setCheckingPref(false);
    })();
    return () => {
      active = false;
    };
  }, [choose, stockApproved]);

  const handleToggleAutoOpen = async (val: boolean) => {
    setAutoOpenStock(val);
    await setAutoOpenStockManager(val);
  };

  if (checkingPref) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.root,
        {
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
        },
      ]}
    >
      <View style={styles.header}>
        <View style={styles.brandRow}>
          <View style={styles.logoBox}>
            <Image
              source={require('../../assets/icon.png')}
              style={styles.logoImg}
              resizeMode="contain"
            />
          </View>
          <View>
            <Text style={styles.brandTitle}>Scanqivo</Text>
            <Text style={styles.brandSub}>
              Hello, {profile?.name || 'Inventory Manager'}
            </Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionHeading}>Choose Workspace</Text>

        {isStockBlocked ? (
          <TouchableOpacity
            style={styles.offlineBanner}
            activeOpacity={0.85}
            onPress={() => void retryConnection()}
          >
            <Ionicons name="cloud-offline-outline" size={20} color={COLORS.warning} />
            <View style={styles.flex}>
              <Text style={styles.offlineBannerTitle}>{blockTitle}</Text>
              <Text style={styles.offlineBannerSub}>
                Stock Manager is paused until internet returns. QR & Barcode Studio and External POS Scanner work normally.
              </Text>
            </View>
            <Ionicons name="refresh" size={18} color={COLORS.warning} />
          </TouchableOpacity>
        ) : null}

        {/* Primary / Prioritized Main Feature */}
        <TouchableOpacity
          style={[
            styles.heroCard,
            (isStockBlocked || needsApproval) && styles.heroCardBlocked,
          ]}
          activeOpacity={0.92}
          onPress={() => {
            if (isStockBlocked) {
              Alert.alert(blockTitle, blockMessage);
              return;
            }
            router.replace('/(tabs)/home');
          }}
        >
          <View style={styles.heroTop}>
            <Text style={styles.heroTitle}>Scanqivo Stock Manager</Text>
            {isStockBlocked ? (
              <View style={styles.offlinePill}>
                <Ionicons name="lock-closed" size={12} color={COLORS.warning} />
                <Text style={styles.offlinePillText}>Needs Internet</Text>
              </View>
            ) : needsApproval ? (
              <View style={styles.offlinePill}>
                <Ionicons
                  name={accessStatus === 'rejected' ? 'close-circle' : 'hourglass-outline'}
                  size={12}
                  color={COLORS.warning}
                />
                <Text style={styles.offlinePillText}>
                  {accessStatus === 'rejected' ? 'Access Declined' : 'Pending Approval'}
                </Text>
              </View>
            ) : (
              <Ionicons name="arrow-forward-circle" size={28} color={COLORS.textOnPrimary} />
            )}
          </View>

          <Text style={styles.heroSub}>
            {needsApproval
              ? 'Waiting for administrator approval to unlock cloud inventory. QR & Barcode Studio and External POS Scanner are ready below.'
              : 'Manage your cloud inventory, scan products, track stock movements, and generate product QRs.'}
          </Text>

          <View style={styles.heroStats}>
            <View style={styles.heroStatPill}>
              <Ionicons name="cube-outline" size={14} color={COLORS.textOnPrimary} />
              <Text style={styles.heroStatText}>
                {typeof profile?.productLimit === 'number'
                  ? `${formatProductQuotaLabel(profile, stats.totalProducts)} Products`
                  : `${stats.totalProducts} Products`}
              </Text>
            </View>
            <View style={styles.heroStatPill}>
              <Ionicons name="scan-outline" size={14} color={COLORS.textOnPrimary} />
              <Text style={styles.heroStatText}>{stats.totalScans} Scans</Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* Secondary Service 2: Standalone QR & Barcode Studio */}
        <TouchableOpacity
          style={styles.serviceCard}
          activeOpacity={0.85}
          onPress={() => router.push('/utility')}
        >
          <View style={[styles.serviceIcon, { backgroundColor: COLORS.infoBg }]}>
            <Ionicons name="qr-code-outline" size={26} color={COLORS.info} />
          </View>
          <View style={styles.flex}>
            <Text style={styles.serviceTitle}>QR & Barcode Studio</Text>
            <Text style={styles.serviceSub}>
              Scan any QR or barcode to read, copy, open URLs, or generate custom QRs (link, text, Wi-Fi).
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
        </TouchableOpacity>

        {/* Secondary Service 3: External POS Scanner */}
        <TouchableOpacity
          style={styles.serviceCard}
          activeOpacity={0.85}
          onPress={() => router.push('/companion')}
        >
          <View style={[styles.serviceIcon, { backgroundColor: COLORS.successBg }]}>
            <Ionicons name="desktop-outline" size={26} color={COLORS.primary} />
          </View>
          <View style={styles.flex}>
            <View style={styles.titleRow}>
              <Text style={styles.serviceTitle}>External POS Scanner</Text>
              <View
                style={[
                  styles.posPill,
                  {
                    backgroundColor:
                      posStatus === 'connected' ? COLORS.successBg : COLORS.divider,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.posPillText,
                    {
                      color:
                        posStatus === 'connected'
                          ? COLORS.primaryDark
                          : COLORS.textSecondary,
                    },
                  ]}
                >
                  {posStatus === 'connected'
                    ? 'Connected'
                    : posConfig
                      ? 'Paired'
                      : 'Wi-Fi'}
                </Text>
              </View>
            </View>
            <Text style={styles.serviceSub}>
              Wirelessly scan for POS Checkout Cart, Add Product, Price Lookup & Offline Stocktake.
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
        </TouchableOpacity>

        <View style={styles.prefCard}>
          <View style={styles.flex}>
            <Text style={styles.prefTitle}>Always open Stock Manager directly</Text>
            <Text style={styles.prefSub}>
              Skip this chooser on app launch (you can still switch services anytime from the header).
            </Text>
          </View>
          <Switch
            value={autoOpenStock}
            onValueChange={handleToggleAutoOpen}
            trackColor={{ false: COLORS.border, true: COLORS.primaryMuted }}
            thumbColor={autoOpenStock ? COLORS.primaryDark : '#FFFFFF'}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  loadingScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
  root: { flex: 1, backgroundColor: COLORS.primaryDark },
  header: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logoBox: {
    width: 46,
    height: 46,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    padding: 4,
    overflow: 'hidden',
  },
  logoImg: { width: '100%', height: '100%' },
  brandTitle: { fontSize: 22, fontWeight: '800', color: COLORS.textOnPrimary },
  brandSub: { fontSize: 13, color: COLORS.primaryLight },
  scroll: {
    flex: 1,
    backgroundColor: COLORS.background,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
  },
  content: { padding: SPACING.lg, gap: SPACING.md },
  flex: { flex: 1 },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  heroCard: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    elevation: 4,
    gap: 10,
  },
  heroCardBlocked: {
    backgroundColor: '#475569',
    opacity: 0.9,
  },
  offlineBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: COLORS.warningBg,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  offlineBannerTitle: { fontSize: 13, fontWeight: '800', color: COLORS.warning },
  offlineBannerSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2, lineHeight: 16 },
  offlinePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.warningBg,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  offlinePillText: { fontSize: 11, fontWeight: '700', color: COLORS.warning },
  heroTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.full,
  },
  heroBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.primaryDark,
    letterSpacing: 0.4,
  },
  heroTitle: { fontSize: 22, fontWeight: '800', color: COLORS.textOnPrimary },
  heroSub: { fontSize: 13, color: COLORS.primaryLight, lineHeight: 19 },
  heroStats: { flexDirection: 'row', gap: 8, marginTop: 4 },
  heroStatPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(0,0,0,0.18)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  heroStatText: { fontSize: 12, fontWeight: '700', color: COLORS.textOnPrimary },
  serviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    elevation: 1,
  },
  serviceIcon: {
    width: 50,
    height: 50,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  serviceTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  serviceSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 3, lineHeight: 17 },
  posPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  posPillText: { fontSize: 11, fontWeight: '700' },
  prefCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginTop: 4,
  },
  prefTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  prefSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
});
