import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS, SPACING } from '@/theme/colors';

interface AuthBrandHeaderProps {
  compact?: boolean;
}

/**
 * Shared Scanqivo logo + wordmark header used across Auth screens.
 */
export const AuthBrandHeader: React.FC<AuthBrandHeaderProps> = ({ compact = false }) => {
  return (
    <View style={[styles.brandHeader, compact && styles.brandHeaderCompact]}>
      <View style={[styles.logoBadge, compact && styles.logoBadgeCompact]}>
        <Image
          source={require('../../assets/icon.png')}
          style={styles.logoImage}
          resizeMode="contain"
        />
      </View>
      <Text style={[styles.brandTitle, compact && styles.brandTitleCompact]}>Scanqivo</Text>
      <Text style={styles.brandSubtitle}>Scan • Manage • Track</Text>
    </View>
  );
};


const styles = StyleSheet.create({
  brandHeader: {
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  brandHeaderCompact: {
    marginBottom: SPACING.md,
  },
  logoBadge: {
    width: 80,
    height: 80,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surface,
    padding: 8,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.sm,
    elevation: 4,
  },
  logoBadgeCompact: {
    width: 64,
    height: 64,
    padding: 6,
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
  brandTitle: {
    fontSize: 30,
    fontWeight: '800',
    color: COLORS.textOnPrimary,
    letterSpacing: 0.5,
  },
  brandTitleCompact: {
    fontSize: 24,
  },
  brandSubtitle: {
    fontSize: 13,
    color: COLORS.primaryLight,
    marginTop: 2,
  },
});
