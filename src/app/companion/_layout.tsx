import React, { useState } from 'react';
import { TouchableOpacity, View } from 'react-native';
import { Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ServiceSwitcherSheet } from '@/components/ServiceSwitcherSheet';
import { COLORS } from '@/theme/colors';

/**
 * Companion sub-route _layout.tsx: wraps all POS External Scanner screens
 * with one shared emerald Stack header, service switcher, and bottom safe-area clearance.
 */
export default function CompanionLayout() {
  const insets = useSafeAreaInsets();
  const [switcherOpen, setSwitcherOpen] = useState(false);

  return (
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
          headerRight: () => (
            <TouchableOpacity
              onPress={() => setSwitcherOpen(true)}
              style={{
                padding: 6,
                borderRadius: 999,
                backgroundColor: 'rgba(255,255,255,0.16)',
              }}
            >
              <Ionicons name="apps-outline" size={20} color={COLORS.textOnPrimary} />
            </TouchableOpacity>
          ),
        }}
      >
        <Stack.Screen name="index" options={{ title: 'POS External Scanner' }} />
        <Stack.Screen name="pair" options={{ title: 'Pair Desktop POS' }} />
        <Stack.Screen name="live-scan" options={{ title: 'POS Live Scan', headerShown: false }} />
        <Stack.Screen name="lookup" options={{ title: 'Price & Stock Lookup' }} />
        <Stack.Screen name="stocktake" options={{ title: 'Offline Stocktake' }} />
      </Stack>

      <ServiceSwitcherSheet
        visible={switcherOpen}
        activeService="pos"
        onClose={() => setSwitcherOpen(false)}
      />
    </View>
  );
}
