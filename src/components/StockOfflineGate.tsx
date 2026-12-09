import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { useAppNetwork } from '@/context/NetworkContext';
import { COLORS, RADIUS, SPACING } from '@/theme/colors';
import { getStockAccessStatus, isStockManagerApproved } from '@/utils/accountAccess';

interface StockOfflineGateProps {
  children: React.ReactNode;
}

/**
 * Blocks Stock Manager routes whenever internet is unavailable, a cloud connection
 * error occurs, or the user has not yet been approved by an administrator.
 */
export const StockOfflineGate: React.FC<StockOfflineGateProps> = ({ children }) => {
  const insets = useSafeAreaInsets();
  const { profile, refreshProfile } = useAuth();
  const { isStockBlocked, blockTitle, blockMessage, retryConnection } = useAppNetwork();
  const [retrying, setRetrying] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const stockApproved = isStockManagerApproved(profile);
  const accessStatus = getStockAccessStatus(profile);

  if (!isStockBlocked && stockApproved) {
    return <>{children}</>;
  }

  const isOfflineBlock = isStockBlocked;
  const isRejected = !isOfflineBlock && accessStatus === 'rejected';

  const cardTitle = isOfflineBlock
    ? blockTitle
    : isRejected
      ? 'Stock Manager Access Declined'
      : 'Approval Required';

  const cardMessage = isOfflineBlock
    ? blockMessage
    : isRejected
      ? 'Your access to Scanqivo Stock Manager was not approved. Please contact your administrator, or use the offline tools below.'
      : 'Your account is waiting for administrator approval before you can use Scanqivo Stock Manager. Your QR & Barcode Studio and External POS Scanner are ready right now.';

  const iconName = isOfflineBlock
    ? 'cloud-offline-outline'
    : isRejected
      ? 'close-circle-outline'
      : 'hourglass-outline';

  const iconColor = isRejected ? COLORS.danger : COLORS.warning;
  const iconBg = isRejected ? COLORS.dangerBg : COLORS.warningBg;

  const handleRetry = async () => {
    setRetrying(true);
    setStatusNote(null);
    if (isOfflineBlock) {
      const ok = await retryConnection();
      if (!ok) {
        setStatusNote(
          'Still no internet connection. Please turn on Wi-Fi or mobile data and try again.'
        );
      }
    } else {
      const updated = await refreshProfile();
      if (!updated) {
        setStatusNote('Unable to check status right now. Please try again in a moment.');
      } else if (updated.stockAccess === 'rejected') {
        setStatusNote('Your account is currently marked as declined by an administrator.');
      } else if (updated.stockAccess !== 'approved') {
        setStatusNote(
          'Still waiting for administrator approval. It will unlock automatically once approved.'
        );
      }
    }
    setRetrying(false);
  };

  return (
    <View
      style={[
        styles.root,
        {
          paddingTop: insets.top + SPACING.lg,
          paddingBottom: Math.max(insets.bottom, SPACING.md) + SPACING.md,
        },
      ]}
    >
      <View style={styles.card}>
        <View style={[styles.iconCircle, { backgroundColor: iconBg }]}>
          <Ionicons name={iconName} size={42} color={iconColor} />
        </View>

        <Text style={styles.title}>{cardTitle}</Text>
        <Text style={styles.message}>{cardMessage}</Text>

        {statusNote ? (
          <View style={styles.tipBanner}>
            <Ionicons name="information-circle-outline" size={16} color={COLORS.warning} />
            <Text style={styles.tipText}>{statusNote}</Text>
          </View>
        ) : null}

        <TouchableOpacity
          style={[styles.retryBtn, retrying && styles.btnDisabled]}
          onPress={handleRetry}
          disabled={retrying}
        >
          {retrying ? (
            <ActivityIndicator size="small" color={COLORS.textOnPrimary} />
          ) : (
            <>
              <Ionicons name="refresh" size={18} color={COLORS.textOnPrimary} />
              <Text style={styles.retryBtnText}>
                {isOfflineBlock ? 'Try Again' : 'Check Approval Status'}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.offlineSection}>
        <Text style={styles.sectionLabel}>
          {isOfflineBlock ? 'Available Without Internet' : 'Available Right Now'}
        </Text>

        <TouchableOpacity
          style={styles.toolBtn}
          activeOpacity={0.85}
          onPress={() => router.replace('/utility')}
        >
          <View style={[styles.toolIcon, { backgroundColor: COLORS.infoBg }]}>
            <Ionicons name="qr-code-outline" size={22} color={COLORS.info} />
          </View>
          <View style={styles.flex}>
            <Text style={styles.toolTitle}>QR & Barcode Studio</Text>
            <Text style={styles.toolSub}>Scan codes, read links & generate QRs</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.toolBtn}
          activeOpacity={0.85}
          onPress={() => router.replace('/companion')}
        >
          <View style={[styles.toolIcon, { backgroundColor: COLORS.successBg }]}>
            <Ionicons name="desktop-outline" size={22} color={COLORS.primary} />
          </View>
          <View style={styles.flex}>
            <Text style={styles.toolTitle}>External POS Scanner</Text>
            <Text style={styles.toolSub}>Use local shop Wi-Fi & offline stocktake</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.hubLinkBtn}
        onPress={() => router.replace('/?choose=true')}
      >
        <Text style={styles.hubLinkText}>Back to Service Chooser</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.lg,
    justifyContent: 'center',
    gap: SPACING.lg,
  },
  flex: { flex: 1 },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.xl,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.sm,
  },
  iconCircle: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: COLORS.warningBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xs,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.textPrimary,
    textAlign: 'center',
  },
  message: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  tipBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.warningBg,
    borderRadius: RADIUS.md,
    padding: SPACING.sm,
    marginTop: 4,
    alignSelf: 'stretch',
  },
  tipText: { flex: 1, fontSize: 12, color: COLORS.warning, fontWeight: '600' },
  retryBtn: {
    marginTop: SPACING.sm,
    alignSelf: 'stretch',
    height: 48,
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  btnDisabled: { opacity: 0.7 },
  retryBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.textOnPrimary },
  offlineSection: { gap: SPACING.sm },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textSecondary,
    paddingHorizontal: 2,
  },
  toolBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  toolIcon: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  toolSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 1 },
  hubLinkBtn: {
    alignItems: 'center',
    paddingVertical: SPACING.xs,
  },
  hubLinkText: { fontSize: 14, fontWeight: '700', color: COLORS.primaryDark },
});
