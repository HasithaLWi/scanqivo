import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, RADIUS, SPACING } from '../theme/colors';

interface SafeBottomSheetProps {
  children: React.ReactNode;
  style?: ViewStyle;
}

/**
 * Reusable bottom sheet container for modals and camera overlays that guarantees
 * bottom clearance above the Android 3-button / gesture navigation bar.
 */
export const SafeBottomSheet: React.FC<SafeBottomSheetProps> = ({ children, style }) => {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.sheet,
        {
          paddingBottom: Math.max(insets.bottom, SPACING.md) + SPACING.md,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xl,
  },
});
