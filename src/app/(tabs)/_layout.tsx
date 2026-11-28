import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Tabs, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '@/theme/colors';

type IconName = keyof typeof Ionicons.glyphMap;

function makeTabIcon(activeIcon: IconName, inactiveIcon: IconName) {
  return ({ color, size, focused }: { color: unknown; size: number; focused: boolean }) => (
    <Ionicons
      name={focused ? activeIcon : inactiveIcon}
      size={size}
      color={typeof color === 'string' ? color : focused ? COLORS.primary : COLORS.textMuted}
    />
  );
}

/**
 * Tabs _layout.tsx: manages the 4 bottom tabs (Home, History, Products, Profile),
 * shared emerald headers (automatic status-bar spacing), and safe-area bottom insets.
 */
export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, 8);

  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.primaryDark },
        headerTintColor: COLORS.textOnPrimary,
        headerTitleStyle: { fontWeight: '700', fontSize: 20 },
        headerShadowVisible: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          height: 54 + bottomPadding,
          paddingBottom: bottomPadding,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          headerTitle: () => (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Ionicons name="barcode-outline" size={26} color={COLORS.textOnPrimary} />
              <Text style={{ fontSize: 21, fontWeight: '800', color: COLORS.textOnPrimary }}>
                Scanqivo
              </Text>
            </View>
          ),
          headerRight: () => (
            <TouchableOpacity
              onPress={() => router.push('/(tabs)/profile')}
              style={{
                marginRight: 16,
                padding: 6,
                borderRadius: 999,
                backgroundColor: 'rgba(255,255,255,0.16)',
              }}
            >
              <Ionicons name="settings-outline" size={21} color={COLORS.textOnPrimary} />
            </TouchableOpacity>
          ),
          tabBarIcon: makeTabIcon('home', 'home-outline'),
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'History',
          headerTitle: 'Scan History',
          tabBarIcon: makeTabIcon('time', 'time-outline'),
        }}
      />
      <Tabs.Screen
        name="products"
        options={{
          title: 'Products',
          headerTitle: 'My Products',
          headerRight: () => (
            <TouchableOpacity
              onPress={() => router.push('/scanner')}
              style={{
                marginRight: 16,
                padding: 6,
                borderRadius: 999,
                backgroundColor: 'rgba(255,255,255,0.16)',
              }}
            >
              <Ionicons name="scan-outline" size={21} color={COLORS.textOnPrimary} />
            </TouchableOpacity>
          ),
          tabBarIcon: makeTabIcon('cube', 'cube-outline'),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          headerTitle: 'Profile & Settings',
          tabBarIcon: makeTabIcon('person', 'person-outline'),
        }}
      />
    </Tabs>
  );
}
