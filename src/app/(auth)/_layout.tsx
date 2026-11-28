import React from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '@/theme/colors';

/**
 * Auth _layout.tsx: wraps Login, Register, and ForgotPassword with shared
 * top/bottom safe-area insets and dark-emerald background.
 */
export default function AuthLayout() {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: COLORS.primaryDark,
        paddingTop: insets.top,
        paddingBottom: insets.bottom,
      }}
    >
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: COLORS.primaryDark },
        }}
      />
    </View>
  );
}
