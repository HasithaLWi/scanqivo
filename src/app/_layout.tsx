import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { InventoryProvider } from '@/context/InventoryContext';
import { NetworkProvider } from '@/context/NetworkContext';
import { PosCompanionProvider } from '@/context/PosCompanionContext';
import { COLORS } from '@/theme/colors';

function RootStackNavigator() {
  const { user, profile, initializing } = useAuth();
  const isAllowedSession = Boolean(user) && profile?.status !== 'suspended';

  if (initializing) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!isAllowedSession}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>

      <Stack.Protected guard={isAllowedSession}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="utility" />
        <Stack.Screen name="products" />
        <Stack.Screen name="companion" />
        <Stack.Screen
          name="scanner"
          options={{ animation: 'slide_from_bottom' }}
        />
      </Stack.Protected>
    </Stack>
  );
}

/**
 * Root _layout.tsx: wraps the entire app with SafeAreaProvider, global contexts,
 * StatusBar, and declarative auth-protected route groups.
 */
export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <NetworkProvider>
        <AuthProvider>
          <InventoryProvider>
            <PosCompanionProvider>
              <StatusBar style="light" />
              <RootStackNavigator />
            </PosCompanionProvider>
          </InventoryProvider>
        </AuthProvider>
      </NetworkProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
  },
});
