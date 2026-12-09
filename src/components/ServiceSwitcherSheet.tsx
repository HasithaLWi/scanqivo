import React from 'react';
import { Alert, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { SafeBottomSheet } from '@/components/SafeBottomSheet';
import { useAuth } from '@/context/AuthContext';
import { useAppNetwork } from '@/context/NetworkContext';
import { COLORS, RADIUS, SPACING } from '@/theme/colors';
import { getStockAccessStatus, isStockManagerApproved } from '@/utils/accountAccess';

export type ActiveService = 'stock' | 'utility' | 'pos';

interface ServiceSwitcherSheetProps {
  visible: boolean;
  activeService: ActiveService;
  onClose: () => void;
}

const SERVICES: {
  key: ActiveService;
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  route: '/(tabs)/home' | '/utility' | '/companion';
}[] = [
  {
    key: 'stock',
    title: 'Scanqivo Stock Manager',
    subtitle: 'Inventory, products, categories & cloud sync',
    icon: 'cube-outline',
    route: '/(tabs)/home',
  },
  {
    key: 'utility',
    title: 'QR & Barcode Studio',
    subtitle: 'Scan, decode, copy, open URLs & generate QRs',
    icon: 'qr-code-outline',
    route: '/utility',
  },
  {
    key: 'pos',
    title: 'External POS Scanner',
    subtitle: 'Wireless desktop POS cart, add & offline stocktake',
    icon: 'desktop-outline',
    route: '/companion',
  },
];

export const ServiceSwitcherSheet: React.FC<ServiceSwitcherSheetProps> = ({
  visible,
  activeService,
  onClose,
}) => {
  const { profile } = useAuth();
  const { isStockBlocked, blockTitle, blockMessage } = useAppNetwork();
  const stockApproved = isStockManagerApproved(profile);
  const accessStatus = getStockAccessStatus(profile);

  const handleNavigate = (
    route: '/(tabs)/home' | '/utility' | '/companion' | '/?choose=true',
    key?: ActiveService
  ) => {
    if (key === 'stock' && isStockBlocked) {
      Alert.alert(blockTitle, blockMessage);
      return;
    }
    onClose();
    router.replace(route);
  };

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose}>
        <TouchableOpacity activeOpacity={1} onPress={() => {}}>
          <SafeBottomSheet>
            <View style={styles.headerRow}>
              <Text style={styles.title}>Switch Service</Text>
              <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                <Ionicons name="close" size={22} color={COLORS.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.list}>
              {SERVICES.map((item) => {
                const isActive = item.key === activeService;
                const isOfflineLocked = item.key === 'stock' && isStockBlocked;
                const isApprovalLocked = item.key === 'stock' && !isStockBlocked && !stockApproved;
                const isBlocked = isOfflineLocked || isApprovalLocked;
                const statusBadgeLabel = isOfflineLocked
                  ? 'Needs internet'
                  : accessStatus === 'rejected'
                    ? 'Access declined'
                    : 'Pending approval';
                return (
                  <TouchableOpacity
                    key={item.key}
                    style={[
                      styles.row,
                      isActive && styles.rowActive,
                      isBlocked && styles.rowBlocked,
                    ]}
                    onPress={() => handleNavigate(item.route, item.key)}
                  >
                    <View style={[styles.iconBox, isActive && styles.iconBoxActive]}>
                      <Ionicons
                        name={item.icon}
                        size={22}
                        color={isActive ? COLORS.textOnPrimary : COLORS.primaryDark}
                      />
                    </View>
                    <View style={styles.flex}>
                      <View style={styles.rowTitleWrap}>
                        <Text style={styles.rowTitle}>{item.title}</Text>
                        {isBlocked ? (
                          <View style={styles.needsNetPill}>
                            <Text style={styles.needsNetText}>{statusBadgeLabel}</Text>
                          </View>
                        ) : null}
                      </View>
                      <Text style={styles.rowSub}>{item.subtitle}</Text>
                    </View>
                    {isBlocked ? (
                      <Ionicons name="lock-closed-outline" size={20} color={COLORS.warning} />
                    ) : isActive ? (
                      <Ionicons name="checkmark-circle" size={22} color={COLORS.primary} />
                    ) : (
                      <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            <TouchableOpacity
              style={styles.hubBtn}
              onPress={() => handleNavigate('/?choose=true')}
            >
              <Ionicons name="apps-outline" size={18} color={COLORS.primaryDark} />
              <Text style={styles.hubBtnText}>Open Service Launcher</Text>
            </TouchableOpacity>
          </SafeBottomSheet>
        </TouchableOpacity>
      </TouchableOpacity>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  title: { fontSize: 19, fontWeight: '800', color: COLORS.textPrimary },
  closeBtn: { padding: 4 },
  list: { gap: SPACING.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: SPACING.md,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surfaceAlt,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  rowActive: {
    backgroundColor: COLORS.primaryLight,
    borderColor: COLORS.primary,
  },
  rowBlocked: {
    opacity: 0.65,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconBoxActive: { backgroundColor: COLORS.primary },
  flex: { flex: 1 },
  rowTitleWrap: { flexDirection: 'row', alignItems: 'center', gap: 6, flexWrap: 'wrap' },
  rowTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  needsNetPill: {
    backgroundColor: COLORS.warningBg,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  needsNetText: { fontSize: 10, fontWeight: '700', color: COLORS.warning },
  rowSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  hubBtn: {
    marginTop: SPACING.md,
    height: 44,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  hubBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.primaryDark },
});
