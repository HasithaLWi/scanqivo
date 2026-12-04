import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { Tabs, router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { ServiceSwitcherSheet } from '@/components/ServiceSwitcherSheet';
import { COLORS } from '@/theme/colors';

type IconName = keyof typeof Ionicons.glyphMap;

function makeTabIcon(activeIcon: IconName, inactiveIcon: IconName) {
  function TabBarIcon({
    color,
    size,
    focused,
  }: {
    color: unknown;
    size: number;
    focused: boolean;
  }) {
    return (
      <Ionicons
        name={focused ? activeIcon : inactiveIcon}
        size={size}
        color={typeof color === 'string' ? color : focused ? COLORS.primary : COLORS.textMuted}
      />
    );
  }
  return TabBarIcon;
}

/**
 * Tabs _layout.tsx: manages the 4 Stock Manager tabs (Home, History, Products, Profile),
 * shared emerald headers, safe-area bottom insets, and quick Service Switcher trigger.
 */
export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, 8);
  const [switcherOpen, setSwitcherOpen] = useState(false);

  return (
    <>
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
          name="home"
          options={{
            title: 'Home',
            headerTitle: () => (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <Ionicons name="barcode-outline" size={25} color={COLORS.textOnPrimary} />
                <Text style={{ fontSize: 20, fontWeight: '800', color: COLORS.textOnPrimary }}>
                  Scanqivo
                </Text>
              </View>
            ),
            headerRight: () => (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginRight: 14 }}>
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
                <TouchableOpacity
                  onPress={() => router.push('/(tabs)/profile')}
                  style={{
                    padding: 6,
                    borderRadius: 999,
                    backgroundColor: 'rgba(255,255,255,0.16)',
                  }}
                >
                  <Ionicons name="settings-outline" size={20} color={COLORS.textOnPrimary} />
                </TouchableOpacity>
              </View>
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

      <ServiceSwitcherSheet
        visible={switcherOpen}
        activeService="stock"
        onClose={() => setSwitcherOpen(false)}
      />
    </>
  );
}
