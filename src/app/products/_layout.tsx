import React from 'react';
import { View } from 'react-native';
import { Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StockOfflineGate } from '@/components/StockOfflineGate';
import { COLORS } from '@/theme/colors';

/**
 * Products sub-route _layout.tsx: wraps all nested product screens
 * (Details, Add/Edit Form, QR Generator, Stock Movements) with one shared
 * emerald Stack header and consistent bottom safe-area clearance.
 */
export default function ProductsSubLayout() {
  const insets = useSafeAreaInsets();

  return (
    <StockOfflineGate>
      <View
        style={{
          flex: 1,
          backgroundColor: COLORS.background,
          paddingBottom: insets.bottom,
        }}
      >
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: COLORS.primaryDark },
            headerTintColor: COLORS.textOnPrimary,
            headerTitleStyle: { fontWeight: '700', fontSize: 18 },
            headerShadowVisible: false,
            contentStyle: { backgroundColor: COLORS.background },
          }}
        >
          <Stack.Screen name="[id]" options={{ title: 'Product Details' }} />
          <Stack.Screen name="form" options={{ title: 'Product' }} />
          <Stack.Screen name="code-generator" options={{ title: 'QR & Code Generator' }} />
          <Stack.Screen name="movements" options={{ title: 'Stock Movements' }} />
          <Stack.Screen name="categories" options={{ title: 'Manage Categories' }} />
        </Stack>
      </View>
    </StockOfflineGate>
  );
}
