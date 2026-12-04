import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { PosConnectionStatus, usePosCompanion } from '@/context/PosCompanionContext';
import { COLORS, RADIUS, SPACING } from '@/theme/colors';

function getStatusMeta(status: PosConnectionStatus) {
  switch (status) {
    case 'connected':
      return {
        label: 'Connected',
        bg: COLORS.successBg,
        color: COLORS.primaryDark,
        dot: '#22C55E',
      };
    case 'checking':
      return {
        label: 'Checking...',
        bg: COLORS.infoBg,
        color: COLORS.info,
        dot: COLORS.info,
      };
    case 'unreachable':
      return {
        label: 'Offline / Unreachable',
        bg: COLORS.warningBg,
        color: COLORS.warning,
        dot: COLORS.warning,
      };
    default:
      return {
        label: 'Not Paired',
        bg: COLORS.divider,
        color: COLORS.textSecondary,
        dot: COLORS.textMuted,
      };
  }
}

export default function CompanionHubScreen() {
  const { config, status, error, stocktakeDraft, refreshHealth, disconnectDevice, clearError } =
    usePosCompanion();
  const [checking, setChecking] = useState(false);

  const meta = getStatusMeta(status);
  const isPaired = Boolean(config);

  const handleRefresh = async () => {
    setChecking(true);
    await refreshHealth();
    setChecking(false);
  };

  const handleDisconnect = () => {
    Alert.alert(
      'Disconnect Desktop POS',
      'Remove saved pairing credentials from this phone?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Disconnect', style: 'destructive', onPress: disconnectDevice },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Compact Connection Status Bar */}
      <View style={styles.connectionBar}>
        <View style={styles.connectionTop}>
          <View style={[styles.statusDot, { backgroundColor: meta.dot }]} />
          <View style={styles.flex}>
            <View style={styles.connectionTitleRow}>
              <Text style={styles.connectionTitle} numberOfLines={1}>
                {config ? 'Desktop POS Bridge' : 'No Desktop POS Paired'}
              </Text>
              <View style={[styles.badge, { backgroundColor: meta.bg }]}>
                <Text style={[styles.badgeText, { color: meta.color }]}>{meta.label}</Text>
              </View>
            </View>
            <Text style={styles.connectionSub} numberOfLines={1}>
              {config ? config.baseUrl : 'Pair over local shop Wi-Fi (port 47830)'}
            </Text>
          </View>
        </View>

        {isPaired ? (
          <View style={styles.connectionActions}>
            <TouchableOpacity
              style={styles.compactBtn}
              onPress={handleRefresh}
              disabled={checking}
            >
              {checking ? (
                <ActivityIndicator size="small" color={COLORS.primaryDark} />
              ) : (
                <>
                  <Ionicons name="refresh" size={16} color={COLORS.primaryDark} />
                  <Text style={styles.compactBtnText}>Refresh</Text>
                </>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.compactBtn}
              onPress={() => router.push('/companion/pair')}
            >
              <Ionicons name="qr-code-outline" size={16} color={COLORS.primaryDark} />
              <Text style={styles.compactBtnText}>Re-Pair</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.unlinkBtn} onPress={handleDisconnect}>
              <Ionicons name="unlink-outline" size={16} color={COLORS.danger} />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.pairPrimaryBtn}
            activeOpacity={0.85}
            onPress={() => router.push('/companion/pair')}
          >
            <Ionicons name="qr-code-outline" size={18} color={COLORS.textOnPrimary} />
            <Text style={styles.pairPrimaryBtnText}>Pair with Desktop POS</Text>
          </TouchableOpacity>
        )}

        {error ? (
          <TouchableOpacity style={styles.errorBanner} onPress={clearError}>
            <Ionicons name="alert-circle" size={16} color={COLORS.danger} />
            <Text style={styles.errorText}>{error}</Text>
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Main Job Hero Action: Scan for POS Cart */}
      <TouchableOpacity
        style={[styles.heroCartBtn, !isPaired && styles.cardDisabled]}
        activeOpacity={0.88}
        disabled={!isPaired}
        onPress={() => router.push('/companion/live-scan?intent=cart')}
      >
        <View style={styles.heroIconWrap}>
          <Ionicons name="barcode-outline" size={30} color={COLORS.primaryDark} />
        </View>
        <View style={styles.flex}>
          <Text style={styles.heroTitle}>Scan for POS Cart</Text>
          <Text style={styles.heroSub}>
            Stream barcodes straight to Desktop checkout cart
          </Text>
        </View>
        <Ionicons name="arrow-forward-circle" size={28} color={COLORS.textOnPrimary} />
      </TouchableOpacity>

      {/* Quick Secondary Actions */}
      <View style={styles.quickGrid}>
        <TouchableOpacity
          style={[styles.quickCard, !isPaired && styles.cardDisabled]}
          activeOpacity={0.85}
          disabled={!isPaired}
          onPress={() => router.push('/companion/live-scan?intent=add')}
        >
          <View style={[styles.quickIcon, { backgroundColor: COLORS.successBg }]}>
            <Ionicons name="add-circle-outline" size={24} color={COLORS.primaryDark} />
          </View>
          <Text style={styles.quickTitle}>Scan to Add Product</Text>
          <Text style={styles.quickSub} numberOfLines={2}>
            Fill barcode in Desktop New Product form
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.quickCard, !isPaired && styles.cardDisabled]}
          activeOpacity={0.85}
          disabled={!isPaired}
          onPress={() => router.push('/companion/lookup')}
        >
          <View style={[styles.quickIcon, { backgroundColor: COLORS.infoBg }]}>
            <Ionicons name="pricetag-outline" size={24} color={COLORS.info} />
          </View>
          <Text style={styles.quickTitle}>Price & Stock Lookup</Text>
          <Text style={styles.quickSub} numberOfLines={2}>
            Check POS selling price & current stock
          </Text>
        </TouchableOpacity>
      </View>

      {/* Offline Stocktake */}
      <TouchableOpacity
        style={styles.stocktakeCard}
        activeOpacity={0.85}
        onPress={() => router.push('/companion/stocktake')}
      >
        <View style={[styles.quickIcon, { backgroundColor: COLORS.warningBg }]}>
          <Ionicons name="clipboard-outline" size={24} color={COLORS.warning} />
        </View>
        <View style={styles.flex}>
          <View style={styles.stocktakeTitleRow}>
            <Text style={styles.quickTitle}>Offline Stocktake</Text>
            {stocktakeDraft.items.length > 0 ? (
              <View style={styles.countPill}>
                <Text style={styles.countPillText}>
                  {stocktakeDraft.items.length} pending
                </Text>
              </View>
            ) : null}
          </View>
          <Text style={styles.quickSub}>
            Count warehouse shelves offline & choose add or replace on upload
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
      </TouchableOpacity>

      <View style={styles.infoNote}>
        <Ionicons name="shield-checkmark-outline" size={16} color={COLORS.textSecondary} />
        <Text style={styles.infoNoteText}>
          Local shop Wi-Fi only (port 47830) • Never modifies Scanqivo cloud inventory.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: SPACING.lg, gap: SPACING.md, paddingBottom: SPACING.xl },
  flex: { flex: 1 },
  connectionBar: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.sm,
  },
  connectionTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  connectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  connectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, flex: 1 },
  connectionSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  badge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: RADIUS.full,
  },
  badgeText: { fontSize: 11, fontWeight: '700' },
  connectionActions: {
    flexDirection: 'row',
    gap: 8,
    paddingTop: 2,
  },
  compactBtn: {
    flex: 1,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primaryLight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  compactBtnText: { fontSize: 13, fontWeight: '700', color: COLORS.primaryDark },
  unlinkBtn: {
    width: 36,
    height: 36,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.dangerBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pairPrimaryBtn: {
    height: 44,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  pairPrimaryBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.textOnPrimary },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.dangerBg,
    padding: SPACING.sm,
    borderRadius: RADIUS.md,
  },
  errorText: { flex: 1, fontSize: 12, color: COLORS.danger },
  heroCartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    elevation: 3,
  },
  heroIconWrap: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.textOnPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textOnPrimary },
  heroSub: { fontSize: 13, color: COLORS.primaryLight, marginTop: 2, lineHeight: 18 },
  quickGrid: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  quickCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 6,
  },
  quickIcon: {
    width: 42,
    height: 42,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  quickTitle: { fontSize: 14, fontWeight: '700', color: COLORS.textPrimary },
  quickSub: { fontSize: 12, color: COLORS.textSecondary, lineHeight: 16 },
  stocktakeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  stocktakeTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  countPill: {
    backgroundColor: COLORS.warningBg,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
  },
  countPillText: { fontSize: 11, fontWeight: '700', color: COLORS.warning },
  cardDisabled: { opacity: 0.45 },
  infoNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
  },
  infoNoteText: { flex: 1, fontSize: 12, color: COLORS.textMuted, lineHeight: 17 },
});
